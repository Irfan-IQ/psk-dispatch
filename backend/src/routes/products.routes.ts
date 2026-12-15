import { Router } from 'express';
import { z } from 'zod';
import { prisma } from '../config/prisma';
import { requireAuth, requireRole } from '../middleware/auth';
import { Role } from '@prisma/client';
import { AppError } from '../middleware/error';
import { logAudit } from '../services/audit';

export const productsRouter = Router();

productsRouter.use(requireAuth);

const productSchema = z.object({
  name: z.string().min(1).max(120).trim(),
  category: z.string().max(80).optional().nullable(),
  unit: z.string().min(1).max(40).default('Packet'),
  description: z.string().max(500).optional().nullable(),
  isActive: z.boolean().optional(),
});

productsRouter.get('/', async (req, res, next) => {
  try {
    const includeInactive = req.query.includeInactive === 'true';
    const search = (req.query.search as string | undefined)?.trim();
    const where: Record<string, unknown> = {};
    if (!includeInactive) where.isActive = true;
    if (search) where.name = { contains: search, mode: 'insensitive' };
    const products = await prisma.product.findMany({ where, orderBy: { name: 'asc' } });
    res.json({ products });
  } catch (e) {
    next(e);
  }
});

productsRouter.post('/', requireRole(Role.HEAD_MONITOR), async (req, res, next) => {
  try {
    const data = productSchema.parse(req.body);
    const created = await prisma.product.create({
      data: {
        name: data.name,
        category: data.category ?? null,
        unit: data.unit,
        description: data.description ?? null,
        isActive: data.isActive ?? true,
      },
    });
    await logAudit({
      userId: req.user!.id,
      entityType: 'Product',
      entityId: created.id,
      action: 'CREATE',
      newValues: created,
    });
    res.status(201).json({ product: created });
  } catch (e) {
    next(e);
  }
});

productsRouter.put('/:id', requireRole(Role.HEAD_MONITOR), async (req, res, next) => {
  try {
    const { id } = req.params;
    const data = productSchema.partial().parse(req.body);
    const existing = await prisma.product.findUnique({ where: { id } });
    if (!existing) throw new AppError(404, 'Product not found');
    const updated = await prisma.product.update({
      where: { id },
      data: {
        name: data.name ?? existing.name,
        category: data.category === undefined ? existing.category : data.category,
        unit: data.unit ?? existing.unit,
        description: data.description === undefined ? existing.description : data.description,
        isActive: data.isActive ?? existing.isActive,
      },
    });
    await logAudit({
      userId: req.user!.id,
      entityType: 'Product',
      entityId: id,
      action: 'UPDATE',
      oldValues: existing,
      newValues: updated,
    });
    res.json({ product: updated });
  } catch (e) {
    next(e);
  }
});

productsRouter.patch('/:id/status', requireRole(Role.HEAD_MONITOR), async (req, res, next) => {
  try {
    const { id } = req.params;
    const schema = z.object({ isActive: z.boolean() });
    const { isActive } = schema.parse(req.body);
    const existing = await prisma.product.findUnique({ where: { id } });
    if (!existing) throw new AppError(404, 'Product not found');
    const updated = await prisma.product.update({ where: { id }, data: { isActive } });
    await logAudit({
      userId: req.user!.id,
      entityType: 'Product',
      entityId: id,
      action: isActive ? 'ACTIVATE' : 'DEACTIVATE',
      oldValues: { isActive: existing.isActive },
      newValues: { isActive },
    });
    res.json({ product: updated });
  } catch (e) {
    next(e);
  }
});

productsRouter.get('/:id', async (req, res, next) => {
  try {
    const product = await prisma.product.findUnique({ where: { id: req.params.id } });
    if (!product) throw new AppError(404, 'Product not found');
    res.json({ product });
  } catch (e) {
    next(e);
  }
});
