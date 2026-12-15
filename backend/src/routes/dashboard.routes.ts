import { Router } from 'express';
import { z } from 'zod';
import { Channel, Prisma } from '@prisma/client';
import { prisma } from '../config/prisma';
import { requireAuth } from '../middleware/auth';
import { parseBusinessDate, todayInTZ } from '../utils/date';
import { totalsByChannel, totalsByProduct, grandTotal } from '../services/aggregations';

export const dashboardRouter = Router();
dashboardRouter.use(requireAuth);

const dateSchema = z
  .string()
  .regex(/^\d{4}-\d{2}-\d{2}$/)
  .optional();

function rangeWhere(q: { date?: string; startDate?: string; endDate?: string }): Prisma.DispatchEntryWhereInput {
  const where: Prisma.DispatchEntryWhereInput = {};
  if (q.date) {
    where.dispatchDate = parseBusinessDate(q.date);
  } else if (q.startDate && q.endDate) {
    where.dispatchDate = {
      gte: parseBusinessDate(q.startDate),
      lte: parseBusinessDate(q.endDate),
    };
  } else if (q.startDate) {
    where.dispatchDate = { gte: parseBusinessDate(q.startDate) };
  } else if (q.endDate) {
    where.dispatchDate = { lte: parseBusinessDate(q.endDate) };
  }
  return where;
}

dashboardRouter.get('/admin', async (req, res, next) => {
  try {
    const date = (req.query.date as string | undefined) ?? todayInTZ();
    const where = rangeWhere({ date });
    const [channels, total, recent] = await Promise.all([
      totalsByChannel(where),
      grandTotal(where),
      prisma.dispatchEntry.findMany({
        where,
        include: { product: true, createdBy: { select: { id: true, name: true, username: true } } },
        orderBy: { createdAt: 'desc' },
        take: 10,
      }),
    ]);
    res.json({ date, channels, total, recent });
  } catch (e) {
    next(e);
  }
});

const monitorQuery = z.object({
  date: dateSchema,
  startDate: dateSchema,
  endDate: dateSchema,
});

dashboardRouter.get('/monitor', async (req, res, next) => {
  try {
    const q = monitorQuery.parse(req.query);
    const date = !q.startDate && !q.endDate ? q.date ?? todayInTZ() : undefined;
    const where = rangeWhere({ date, startDate: q.startDate, endDate: q.endDate });
    const [channels, products, total] = await Promise.all([
      totalsByChannel(where),
      totalsByProduct(where),
      grandTotal(where),
    ]);
    res.json({
      period: { date, startDate: q.startDate, endDate: q.endDate },
      total,
      channels,
      products,
      productsCount: products.length,
      channelsUsed: Object.values(channels).filter((c) => c.quantity > 0).length,
    });
  } catch (e) {
    next(e);
  }
});

dashboardRouter.get('/channel-summary', async (req, res, next) => {
  try {
    const schema = z.object({
      channel: z.nativeEnum(Channel),
      date: dateSchema,
      startDate: dateSchema,
      endDate: dateSchema,
    });
    const q = schema.parse(req.query);
    const where = rangeWhere(q);
    where.channel = q.channel;
    const [total, products] = await Promise.all([grandTotal(where), totalsByProduct(where)]);
    res.json({ channel: q.channel, total, products });
  } catch (e) {
    next(e);
  }
});

dashboardRouter.get('/product-summary', async (req, res, next) => {
  try {
    const schema = z.object({
      productId: z.string(),
      date: dateSchema,
      startDate: dateSchema,
      endDate: dateSchema,
    });
    const q = schema.parse(req.query);
    const where = rangeWhere(q);
    where.productId = q.productId;
    const [total, channels] = await Promise.all([grandTotal(where), totalsByChannel(where)]);
    res.json({ productId: q.productId, total, channels });
  } catch (e) {
    next(e);
  }
});
