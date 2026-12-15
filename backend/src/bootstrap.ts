import bcrypt from 'bcrypt';
import { prisma } from './config/prisma';
import { env } from './config/env';
import { Role } from '@prisma/client';

const DEFAULT_PRODUCTS = [
  { name: 'ABC Malt', unit: 'Packet' },
  { name: 'Paranthi', unit: 'Piece' },
  { name: 'Health Mix', unit: 'Packet' },
  { name: 'Masala Combo', unit: 'Combo' },
  { name: 'Malt Combo', unit: 'Combo' },
];

export async function bootstrap() {
  try {
    const existing = await prisma.user.findUnique({ where: { username: env.INITIAL_HM_USER } });
    if (!existing) {
      const passwordHash = await bcrypt.hash(env.INITIAL_HM_PASS, 10);
      await prisma.user.create({
        data: {
          name: env.INITIAL_HM_NAME,
          username: env.INITIAL_HM_USER,
          passwordHash,
          role: Role.HEAD_MONITOR,
        },
      });
      console.log(`[bootstrap] created initial Head Monitor: ${env.INITIAL_HM_USER}`);
    }
    for (const p of DEFAULT_PRODUCTS) {
      await prisma.product.upsert({ where: { name: p.name }, update: {}, create: p });
    }
    console.log('[bootstrap] defaults ready');
  } catch (e) {
    console.error('[bootstrap] failed', e);
  }
}
