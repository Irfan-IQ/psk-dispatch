import { Router } from 'express';
import { z } from 'zod';
import bcrypt from 'bcrypt';
import { Role } from '@prisma/client';
import { prisma } from '../config/prisma';
import { requireAuth, requireRole } from '../middleware/auth';
import { AppError } from '../middleware/error';
import { logAudit } from '../services/audit';

export const usersRouter = Router();
usersRouter.use(requireAuth);

// Users can change their own password
usersRouter.post('/me/password', async (req, res, next) => {
  try {
    const schema = z.object({
      currentPassword: z.string().min(1),
      newPassword: z.string().min(8).max(200),
    });
    const { currentPassword, newPassword } = schema.parse(req.body);
    const user = await prisma.user.findUnique({ where: { id: req.user!.id } });
    if (!user) throw new AppError(404, 'User not found');
    const ok = await bcrypt.compare(currentPassword, user.passwordHash);
    if (!ok) throw new AppError(400, 'Current password incorrect');
    const passwordHash = await bcrypt.hash(newPassword, 10);
    await prisma.user.update({ where: { id: user.id }, data: { passwordHash } });
    await logAudit({ userId: user.id, entityType: 'User', entityId: user.id, action: 'PASSWORD_CHANGE' });
    res.json({ ok: true });
  } catch (e) {
    next(e);
  }
});

// Head Monitor can manage all users
usersRouter.use(requireRole(Role.HEAD_MONITOR));

usersRouter.get('/', async (_req, res, next) => {
  try {
    const users = await prisma.user.findMany({
      select: { id: true, name: true, username: true, role: true, isActive: true, createdAt: true, updatedAt: true },
      orderBy: { createdAt: 'asc' },
    });
    res.json({ users });
  } catch (e) {
    next(e);
  }
});

const createSchema = z.object({
  name: z.string().min(1).max(100),
  username: z.string().min(3).max(60).regex(/^[a-z0-9_.-]+$/, 'lowercase letters, digits, _ . - only'),
  password: z.string().min(8).max(200),
  role: z.nativeEnum(Role).default(Role.ADMIN),
});

usersRouter.post('/', async (req, res, next) => {
  try {
    const data = createSchema.parse(req.body);
    const passwordHash = await bcrypt.hash(data.password, 10);
    const created = await prisma.user.create({
      data: {
        name: data.name,
        username: data.username.toLowerCase(),
        passwordHash,
        role: data.role,
      },
      select: { id: true, name: true, username: true, role: true, isActive: true, createdAt: true },
    });
    await logAudit({
      userId: req.user!.id,
      entityType: 'User',
      entityId: created.id,
      action: 'CREATE',
      newValues: created,
    });
    res.status(201).json({ user: created });
  } catch (e) {
    next(e);
  }
});

const updateSchema = z.object({
  name: z.string().min(1).max(100).optional(),
  role: z.nativeEnum(Role).optional(),
  isActive: z.boolean().optional(),
  password: z.string().min(8).max(200).optional(),
});

usersRouter.put('/:id', async (req, res, next) => {
  try {
    const data = updateSchema.parse(req.body);
    const existing = await prisma.user.findUnique({ where: { id: req.params.id } });
    if (!existing) throw new AppError(404, 'User not found');
    if (existing.id === req.user!.id && data.role && data.role !== existing.role) {
      throw new AppError(400, 'Cannot change your own role');
    }
    if (existing.id === req.user!.id && data.isActive === false) {
      throw new AppError(400, 'Cannot deactivate yourself');
    }
    const update: Record<string, unknown> = {};
    if (data.name !== undefined) update.name = data.name;
    if (data.role !== undefined) update.role = data.role;
    if (data.isActive !== undefined) update.isActive = data.isActive;
    if (data.password) update.passwordHash = await bcrypt.hash(data.password, 10);
    const updated = await prisma.user.update({
      where: { id: existing.id },
      data: update,
      select: { id: true, name: true, username: true, role: true, isActive: true, updatedAt: true },
    });
    await logAudit({
      userId: req.user!.id,
      entityType: 'User',
      entityId: existing.id,
      action: 'UPDATE',
      oldValues: { name: existing.name, role: existing.role, isActive: existing.isActive },
      newValues: { ...updated, passwordChanged: Boolean(data.password) },
    });
    res.json({ user: updated });
  } catch (e) {
    next(e);
  }
});
