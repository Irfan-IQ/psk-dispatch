import { Channel, Prisma } from '@prisma/client';
import { prisma } from '../config/prisma';
import { formatDate } from '../utils/date';

export async function totalsByChannel(where: Prisma.DispatchEntryWhereInput) {
  const rows = await prisma.dispatchEntry.groupBy({
    by: ['channel'],
    where,
    _sum: { quantity: true },
    _count: { _all: true },
  });
  const map = new Map<Channel, { quantity: number; entries: number }>();
  for (const r of rows) map.set(r.channel, { quantity: r._sum.quantity ?? 0, entries: r._count._all });
  const result: Record<Channel, { quantity: number; entries: number }> = {
    WHATSAPP: { quantity: 0, entries: 0 },
    SHOPIFY: { quantity: 0, entries: 0 },
    WEBSITE: { quantity: 0, entries: 0 },
    LOCAL: { quantity: 0, entries: 0 },
  };
  for (const c of Object.keys(result) as Channel[]) {
    const v = map.get(c);
    if (v) result[c] = v;
  }
  return result;
}

export async function totalsByProduct(where: Prisma.DispatchEntryWhereInput) {
  const rows = await prisma.dispatchEntry.groupBy({
    by: ['productId'],
    where,
    _sum: { quantity: true },
    _count: { _all: true },
  });
  const productIds = rows.map((r) => r.productId);
  const products = await prisma.product.findMany({ where: { id: { in: productIds } } });
  const nameById = new Map(products.map((p) => [p.id, p]));
  return rows
    .map((r) => ({
      productId: r.productId,
      productName: nameById.get(r.productId)?.name ?? 'Unknown',
      unit: nameById.get(r.productId)?.unit ?? '',
      quantity: r._sum.quantity ?? 0,
      entries: r._count._all,
    }))
    .sort((a, b) => b.quantity - a.quantity);
}

export async function totalsByProductChannel(where: Prisma.DispatchEntryWhereInput) {
  const rows = await prisma.dispatchEntry.groupBy({
    by: ['productId', 'channel'],
    where,
    _sum: { quantity: true },
  });
  // {productId: {channel: qty}}
  const grid = new Map<string, Record<Channel, number>>();
  for (const r of rows) {
    const g = grid.get(r.productId) ?? { WHATSAPP: 0, SHOPIFY: 0, WEBSITE: 0, LOCAL: 0 };
    g[r.channel] = r._sum.quantity ?? 0;
    grid.set(r.productId, g);
  }
  return grid;
}

export async function dailyTrend(where: Prisma.DispatchEntryWhereInput) {
  const rows = await prisma.dispatchEntry.findMany({
    where,
    select: { dispatchDate: true, quantity: true },
  });
  const map = new Map<string, number>();
  for (const r of rows) {
    const key = formatDate(r.dispatchDate);
    map.set(key, (map.get(key) ?? 0) + r.quantity);
  }
  return map;
}

export async function grandTotal(where: Prisma.DispatchEntryWhereInput) {
  const agg = await prisma.dispatchEntry.aggregate({
    where,
    _sum: { quantity: true },
    _count: { _all: true },
  });
  return { quantity: agg._sum.quantity ?? 0, entries: agg._count._all };
}
