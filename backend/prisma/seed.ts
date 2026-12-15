import { PrismaClient, Role } from '@prisma/client';
import bcrypt from 'bcrypt';
import { env } from '../src/config/env';

const prisma = new PrismaClient();

async function main() {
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
    console.log(`Created initial Head Monitor: ${env.INITIAL_HM_USER}`);
  } else {
    console.log('Head Monitor already exists, skipping');
  }

  const defaults = [
    { name: 'ABC Malt', unit: 'Packet' },
    { name: 'Paranthi', unit: 'Piece' },
    { name: 'Health Mix', unit: 'Packet' },
    { name: 'Masala Combo', unit: 'Combo' },
    { name: 'Malt Combo', unit: 'Combo' },
  ];
  for (const p of defaults) {
    await prisma.product.upsert({
      where: { name: p.name },
      update: {},
      create: p,
    });
  }
  console.log('Seeded default products');
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());
