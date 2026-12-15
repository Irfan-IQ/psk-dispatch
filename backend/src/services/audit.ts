import { prisma } from '../config/prisma';

export async function logAudit(params: {
  userId: string;
  entityType: string;
  entityId: string;
  action: string;
  oldValues?: unknown;
  newValues?: unknown;
}) {
  try {
    await prisma.auditLog.create({
      data: {
        userId: params.userId,
        entityType: params.entityType,
        entityId: params.entityId,
        action: params.action,
        oldValues: (params.oldValues as object) ?? undefined,
        newValues: (params.newValues as object) ?? undefined,
      },
    });
  } catch (e) {
    console.error('[audit] failed', e);
  }
}
