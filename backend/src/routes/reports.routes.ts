import { Router } from 'express';
import { z } from 'zod';
import { Channel, Prisma } from '@prisma/client';
import { prisma } from '../config/prisma';
import { requireAuth, requireRole } from '../middleware/auth';
import { Role } from '@prisma/client';
import { parseBusinessDate, monthRange, rangeDays, formatDate } from '../utils/date';
import {
  totalsByChannel,
  totalsByProduct,
  totalsByProductChannel,
  dailyTrend,
  grandTotal,
} from '../services/aggregations';

export const reportsRouter = Router();
reportsRouter.use(requireAuth, requireRole(Role.HEAD_MONITOR));

const dateReg = /^\d{4}-\d{2}-\d{2}$/;

function buildProductMatrix(
  products: { id: string; name: string; unit: string; isActive: boolean }[],
  grid: Map<string, Record<Channel, number>>,
) {
  return products
    .map((p) => {
      const g = grid.get(p.id) ?? { WHATSAPP: 0, SHOPIFY: 0, WEBSITE: 0, LOCAL: 0 };
      const total = g.WHATSAPP + g.SHOPIFY + g.WEBSITE + g.LOCAL;
      return {
        productId: p.id,
        productName: p.name,
        unit: p.unit,
        isActive: p.isActive,
        channels: g,
        total,
      };
    })
    .sort((a, b) => b.total - a.total);
}

function dailySeries(days: string[], map: Map<string, number>) {
  return days.map((d) => ({ date: d, quantity: map.get(d) ?? 0 }));
}

function insights(
  daily: { date: string; quantity: number }[],
  products: { productName: string; quantity: number }[],
  channels: Record<Channel, { quantity: number; entries: number }>,
) {
  const withData = daily.filter((d) => d.quantity > 0);
  const avg = withData.length ? Math.round(daily.reduce((a, b) => a + b.quantity, 0) / daily.length) : 0;
  const peak = daily.reduce((p, c) => (c.quantity > p.quantity ? c : p), { date: '', quantity: 0 });
  const productsWith = products.filter((p) => p.quantity > 0);
  const most = productsWith[0] ?? null;
  const least = productsWith.length ? productsWith[productsWith.length - 1] : null;
  const chEntries = Object.entries(channels) as [Channel, { quantity: number }][];
  chEntries.sort((a, b) => b[1].quantity - a[1].quantity);
  const topChannel = chEntries[0]?.[1].quantity ? chEntries[0][0] : null;
  return {
    mostDispatchedProduct: most,
    leastDispatchedProduct: least,
    mostActiveChannel: topChannel,
    avgDailyQuantity: avg,
    peakDay: peak.quantity ? peak : null,
  };
}

reportsRouter.get('/daily', async (req, res, next) => {
  try {
    const schema = z.object({ date: z.string().regex(dateReg) });
    const { date } = schema.parse(req.query);
    const day = parseBusinessDate(date);
    const where: Prisma.DispatchEntryWhereInput = { dispatchDate: day };
    const [total, channels, products, entries] = await Promise.all([
      grandTotal(where),
      totalsByChannel(where),
      totalsByProduct(where),
      prisma.dispatchEntry.findMany({
        where,
        include: {
          product: true,
          createdBy: { select: { id: true, name: true, username: true } },
        },
        orderBy: { createdAt: 'asc' },
      }),
    ]);
    res.json({ date, total, channels, products, entries });
  } catch (e) {
    next(e);
  }
});

reportsRouter.get('/monthly', async (req, res, next) => {
  try {
    const schema = z.object({
      month: z.coerce.number().int().min(1).max(12),
      year: z.coerce.number().int().min(2000).max(2100),
    });
    const { month, year } = schema.parse(req.query);
    const { start, end, days } = monthRange(year, month);
    const where: Prisma.DispatchEntryWhereInput = { dispatchDate: { gte: start, lte: end } };
    const [total, channels, products, productMatrix, trendMap, allProducts] = await Promise.all([
      grandTotal(where),
      totalsByChannel(where),
      totalsByProduct(where),
      totalsByProductChannel(where),
      dailyTrend(where),
      prisma.product.findMany({ orderBy: { name: 'asc' } }),
    ]);
    const trend = dailySeries(days, trendMap);
    const matrix = buildProductMatrix(allProducts, productMatrix);
    const ins = insights(trend, products, channels);
    res.json({
      period: { month, year, label: `${year}-${String(month).padStart(2, '0')}` },
      total,
      channels,
      products,
      productsCount: products.length,
      channelsUsed: Object.values(channels).filter((c) => c.quantity > 0).length,
      productMatrix: matrix,
      trend,
      insights: ins,
    });
  } catch (e) {
    next(e);
  }
});

reportsRouter.get('/custom', async (req, res, next) => {
  try {
    const schema = z.object({
      startDate: z.string().regex(dateReg),
      endDate: z.string().regex(dateReg),
    });
    const { startDate, endDate } = schema.parse(req.query);
    const days = rangeDays(startDate, endDate);
    const where: Prisma.DispatchEntryWhereInput = {
      dispatchDate: { gte: parseBusinessDate(startDate), lte: parseBusinessDate(endDate) },
    };
    const [total, channels, products, productMatrix, trendMap, allProducts, entries] = await Promise.all([
      grandTotal(where),
      totalsByChannel(where),
      totalsByProduct(where),
      totalsByProductChannel(where),
      dailyTrend(where),
      prisma.product.findMany({ orderBy: { name: 'asc' } }),
      prisma.dispatchEntry.findMany({
        where,
        include: { product: true, createdBy: { select: { id: true, name: true } } },
        orderBy: [{ dispatchDate: 'asc' }, { createdAt: 'asc' }],
      }),
    ]);
    const trend = dailySeries(days, trendMap);
    const matrix = buildProductMatrix(allProducts, productMatrix);
    const ins = insights(trend, products, channels);
    res.json({
      period: { startDate, endDate },
      total,
      channels,
      products,
      productMatrix: matrix,
      trend,
      insights: ins,
      entries,
    });
  } catch (e) {
    next(e);
  }
});

reportsRouter.get('/product/:productId', async (req, res, next) => {
  try {
    const schema = z.object({
      startDate: z.string().regex(dateReg).optional(),
      endDate: z.string().regex(dateReg).optional(),
    });
    const q = schema.parse(req.query);
    const where: Prisma.DispatchEntryWhereInput = { productId: req.params.productId };
    if (q.startDate && q.endDate) {
      where.dispatchDate = { gte: parseBusinessDate(q.startDate), lte: parseBusinessDate(q.endDate) };
    }
    const product = await prisma.product.findUnique({ where: { id: req.params.productId } });
    if (!product) return res.status(404).json({ error: 'Product not found' });
    const [total, channels, trendMap, entries] = await Promise.all([
      grandTotal(where),
      totalsByChannel(where),
      dailyTrend(where),
      prisma.dispatchEntry.findMany({
        where,
        include: { createdBy: { select: { id: true, name: true } } },
        orderBy: [{ dispatchDate: 'desc' }, { createdAt: 'desc' }],
        take: 200,
      }),
    ]);
    const trend = Array.from(trendMap.entries())
      .map(([date, quantity]) => ({ date, quantity }))
      .sort((a, b) => (a.date < b.date ? -1 : 1));
    res.json({ product, period: q, total, channels, trend, entries });
  } catch (e) {
    next(e);
  }
});

reportsRouter.get('/channel/:channel', async (req, res, next) => {
  try {
    const schema = z.object({
      startDate: z.string().regex(dateReg).optional(),
      endDate: z.string().regex(dateReg).optional(),
    });
    const q = schema.parse(req.query);
    const channel = req.params.channel.toUpperCase() as Channel;
    if (!Object.values(Channel).includes(channel)) return res.status(400).json({ error: 'Invalid channel' });
    const where: Prisma.DispatchEntryWhereInput = { channel };
    if (q.startDate && q.endDate) {
      where.dispatchDate = { gte: parseBusinessDate(q.startDate), lte: parseBusinessDate(q.endDate) };
    }
    const [total, products, trendMap, entries] = await Promise.all([
      grandTotal(where),
      totalsByProduct(where),
      dailyTrend(where),
      prisma.dispatchEntry.findMany({
        where,
        include: { product: true, createdBy: { select: { id: true, name: true } } },
        orderBy: [{ dispatchDate: 'desc' }, { createdAt: 'desc' }],
        take: 200,
      }),
    ]);
    const trend = Array.from(trendMap.entries())
      .map(([date, quantity]) => ({ date, quantity }))
      .sort((a, b) => (a.date < b.date ? -1 : 1));
    res.json({ channel, period: q, total, products, trend, entries });
  } catch (e) {
    next(e);
  }
});

// CSV export
reportsRouter.get('/export', async (req, res, next) => {
  try {
    const schema = z.object({
      type: z.enum(['daily', 'monthly', 'custom', 'product', 'channel']),
      date: z.string().regex(dateReg).optional(),
      startDate: z.string().regex(dateReg).optional(),
      endDate: z.string().regex(dateReg).optional(),
      month: z.coerce.number().int().min(1).max(12).optional(),
      year: z.coerce.number().int().min(2000).max(2100).optional(),
      productId: z.string().optional(),
      channel: z.nativeEnum(Channel).optional(),
    });
    const q = schema.parse(req.query);
    const where: Prisma.DispatchEntryWhereInput = {};
    if (q.type === 'daily') {
      if (!q.date) return res.status(400).json({ error: 'date required' });
      where.dispatchDate = parseBusinessDate(q.date);
    } else if (q.type === 'monthly') {
      if (!q.month || !q.year) return res.status(400).json({ error: 'month and year required' });
      const { start, end } = monthRange(q.year, q.month);
      where.dispatchDate = { gte: start, lte: end };
    } else if (q.type === 'custom') {
      if (!q.startDate || !q.endDate) return res.status(400).json({ error: 'startDate and endDate required' });
      where.dispatchDate = { gte: parseBusinessDate(q.startDate), lte: parseBusinessDate(q.endDate) };
    } else if (q.type === 'product') {
      if (!q.productId) return res.status(400).json({ error: 'productId required' });
      where.productId = q.productId;
      if (q.startDate && q.endDate) {
        where.dispatchDate = { gte: parseBusinessDate(q.startDate), lte: parseBusinessDate(q.endDate) };
      }
    } else if (q.type === 'channel') {
      if (!q.channel) return res.status(400).json({ error: 'channel required' });
      where.channel = q.channel;
      if (q.startDate && q.endDate) {
        where.dispatchDate = { gte: parseBusinessDate(q.startDate), lte: parseBusinessDate(q.endDate) };
      }
    }
    const entries = await prisma.dispatchEntry.findMany({
      where,
      include: { product: true, createdBy: { select: { name: true, username: true } } },
      orderBy: [{ dispatchDate: 'asc' }, { createdAt: 'asc' }],
    });
    const header = [
      'Dispatch Date',
      'Product',
      'Unit',
      'Quantity',
      'Channel',
      'Recorded By',
      'Created At',
      'Updated At',
    ];
    const rows = entries.map((e) =>
      [
        formatDate(e.dispatchDate),
        csvEsc(e.product.name),
        csvEsc(e.product.unit),
        e.quantity,
        e.channel,
        csvEsc(e.createdBy.name),
        e.createdAt.toISOString(),
        e.updatedAt.toISOString(),
      ].join(','),
    );
    const csv = [header.join(','), ...rows].join('\n');
    res.setHeader('Content-Type', 'text/csv; charset=utf-8');
    res.setHeader('Content-Disposition', `attachment; filename="dispatches-${q.type}.csv"`);
    res.send(csv);
  } catch (e) {
    next(e);
  }
});

function csvEsc(s: string): string {
  if (/[",\n]/.test(s)) return '"' + s.replace(/"/g, '""') + '"';
  return s;
}
