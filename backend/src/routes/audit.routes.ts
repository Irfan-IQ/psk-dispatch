import { Router } from 'express';
import { z } from 'zod';
import { Role, Prisma } from '@prisma/client';
import { prisma } from '../config/prisma';
import { requireAuth, requireRole } from '../middleware/auth';

export const auditRouter = Router();
auditRouter.use(requireAuth, requireRole(Role.HEAD_MONITOR));

auditRouter.get('/', async (req, res, next) => {
  try {
    const schema = z.object({
      entityType: z.string().optional(),
      entityId: z.string().optional(),
      userId: z.string().optional(),
      action: z.string().optional(),
      page: z.coerce.number().int().positive().default(1),
      pageSize: z.coerce.number().int().positive().max(200).default(50),
    });
    const q = schema.parse(req.query);
    const where: Prisma.AuditLogWhereInput = {};
    if (q.entityType) where.entityType = q.entityType;
    if (q.entityId) where.entityId = q.entityId;
    if (q.userId) where.userId = q.userId;
    if (q.action) where.action = q.action;
    const [total, logs] = await Promise.all([
      prisma.auditLog.count({ where }),
      prisma.auditLog.findMany({
        where,
        include: { user: { select: { id: true, name: true, username: true, role: true } } },
        orderBy: { createdAt: 'desc' },
        skip: (q.page - 1) * q.pageSize,
        take: q.pageSize,
      }),
    ]);
    res.json({
      logs,
      pagination: { total, page: q.page, pageSize: q.pageSize, pages: Math.ceil(total / q.pageSize) },
    });
  } catch (e) {
    next(e);
  }
});
