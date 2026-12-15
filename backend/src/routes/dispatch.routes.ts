import { Router } from 'express';
import { z } from 'zod';
import { Channel, Role, Prisma } from '@prisma/client';
import { prisma } from '../config/prisma';
import { requireAuth, requireRole } from '../middleware/auth';
import { AppError } from '../middleware/error';
import { parseBusinessDate, todayInTZ } from '../utils/date';
import { logAudit } from '../services/audit';

export const dispatchRouter = Router();
dispatchRouter.use(requireAuth);

const channelEnum = z.nativeEnum(Channel);

const createSchema = z.object({
  productId: z.string().min(1),
  quantity: z.number().int().positive().max(100000),
  channel: channelEnum,
  dispatchDate: z
    .string()
    .regex(/^\d{4}-\d{2}-\d{2}$/)
    .optional(),
});

const updateSchema = z.object({
  productId: z.string().min(1).optional(),
  quantity: z.number().int().positive().max(100000).optional(),
  channel: channelEnum.optional(),
  dispatchDate: z
    .string()
    .regex(/^\d{4}-\d{2}-\d{2}$/)
    .optional(),
});

dispatchRouter.post('/', async (req, res, next) => {
  try {
    const data = createSchema.parse(req.body);
    const product = await prisma.product.findUnique({ where: { id: data.productId } });
    if (!product) throw new AppError(400, 'Product not found');
    if (!product.isActive) throw new AppError(400, 'Product is inactive');
    const dateStr = data.dispatchDate ?? todayInTZ();
    const dispatchDate = parseBusinessDate(dateStr);
    const created = await prisma.dispatchEntry.create({
      data: {
        productId: data.productId,
        quantity: data.quantity,
        channel: data.channel,
        dispatchDate,
        createdById: req.user!.id,
      },
      include: { product: true, createdBy: { select: { id: true, name: true, username: true } } },
    });
    await logAudit({
      userId: req.user!.id,
      entityType: 'DispatchEntry',
      entityId: created.id,
      action: 'CREATE',
      newValues: created,
    });
    res.status(201).json({ entry: created });
  } catch (e) {
    next(e);
  }
});

const listQuery = z.object({
  date: z
    .string()
    .regex(/^\d{4}-\d{2}-\d{2}$/)
    .optional(),
  startDate: z
    .string()
    .regex(/^\d{4}-\d{2}-\d{2}$/)
    .optional(),
  endDate: z
    .string()
    .regex(/^\d{4}-\d{2}-\d{2}$/)
    .optional(),
  channel: channelEnum.optional(),
  productId: z.string().optional(),
  createdById: z.string().optional(),
  page: z.coerce.number().int().positive().default(1),
  pageSize: z.coerce.number().int().positive().max(200).default(50),
});

dispatchRouter.get('/', async (req, res, next) => {
  try {
    const q = listQuery.parse(req.query);
    const where: Prisma.DispatchEntryWhereInput = {};
    if (q.date) {
      const d = parseBusinessDate(q.date);
      where.dispatchDate = d;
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
    if (q.channel) where.channel = q.channel;
    if (q.productId) where.productId = q.productId;
    if (q.createdById) where.createdById = q.createdById;

    const [total, entries] = await Promise.all([
      prisma.dispatchEntry.count({ where }),
      prisma.dispatchEntry.findMany({
        where,
        include: {
          product: true,
          createdBy: { select: { id: true, name: true, username: true } },
        },
        orderBy: [{ dispatchDate: 'desc' }, { createdAt: 'desc' }],
        skip: (q.page - 1) * q.pageSize,
        take: q.pageSize,
      }),
    ]);
    res.json({
      entries,
      pagination: { total, page: q.page, pageSize: q.pageSize, pages: Math.ceil(total / q.pageSize) },
    });
  } catch (e) {
    next(e);
  }
});

dispatchRouter.get('/:id', async (req, res, next) => {
  try {
    const entry = await prisma.dispatchEntry.findUnique({
      where: { id: req.params.id },
      include: {
        product: true,
        createdBy: { select: { id: true, name: true, username: true } },
      },
    });
    if (!entry) throw new AppError(404, 'Dispatch entry not found');
    res.json({ entry });
  } catch (e) {
    next(e);
  }
});

dispatchRouter.put('/:id', async (req, res, next) => {
  try {
    const data = updateSchema.parse(req.body);
    const existing = await prisma.dispatchEntry.findUnique({ where: { id: req.params.id } });
    if (!existing) throw new AppError(404, 'Dispatch entry not found');
    // Admin can only edit own entries from today; HM can edit any
    if (req.user!.role === Role.ADMIN) {
      if (existing.createdById !== req.user!.id) throw new AppError(403, 'Forbidden');
      const todayD = parseBusinessDate(todayInTZ());
      if (existing.dispatchDate.getTime() !== todayD.getTime()) {
        throw new AppError(403, 'Admins can only edit today\'s entries');
      }
    }
    if (data.productId) {
      const product = await prisma.product.findUnique({ where: { id: data.productId } });
      if (!product) throw new AppError(400, 'Product not found');
    }
    const updated = await prisma.dispatchEntry.update({
      where: { id: existing.id },
      data: {
        productId: data.productId ?? existing.productId,
        quantity: data.quantity ?? existing.quantity,
        channel: data.channel ?? existing.channel,
        dispatchDate: data.dispatchDate ? parseBusinessDate(data.dispatchDate) : existing.dispatchDate,
      },
      include: {
        product: true,
        createdBy: { select: { id: true, name: true, username: true } },
      },
    });
    await logAudit({
      userId: req.user!.id,
      entityType: 'DispatchEntry',
      entityId: existing.id,
      action: 'UPDATE',
      oldValues: existing,
      newValues: updated,
    });
    res.json({ entry: updated });
  } catch (e) {
    next(e);
  }
});

dispatchRouter.delete('/:id', async (req, res, next) => {
  try {
    const existing = await prisma.dispatchEntry.findUnique({ where: { id: req.params.id } });
    if (!existing) throw new AppError(404, 'Dispatch entry not found');
    if (req.user!.role === Role.ADMIN) {
      if (existing.createdById !== req.user!.id) throw new AppError(403, 'Forbidden');
      const todayD = parseBusinessDate(todayInTZ());
      if (existing.dispatchDate.getTime() !== todayD.getTime()) {
        throw new AppError(403, 'Admins can only delete today\'s entries');
      }
    }
    await prisma.dispatchEntry.delete({ where: { id: existing.id } });
    await logAudit({
      userId: req.user!.id,
      entityType: 'DispatchEntry',
      entityId: existing.id,
      action: 'DELETE',
      oldValues: existing,
    });
    res.json({ ok: true });
  } catch (e) {
    next(e);
  }
});
