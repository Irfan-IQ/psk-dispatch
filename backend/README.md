# Papa's Kitchen - Backend

Node.js + Express + TypeScript + Prisma + PostgreSQL API.

## Setup

```bash
cp .env.example .env
# edit DATABASE_URL, JWT_SECRET, FRONTEND_URL
npm install
npm run prisma:generate
npm run prisma:dev   # first time: creates migrations
npm run seed         # creates initial Head Monitor and default products
npm run dev
```

## Scripts
- `npm run dev` - start dev server on PORT (default 4000)
- `npm run build` - compile TS to `dist/`
- `npm run start` - run compiled server
- `npm run prisma:migrate` - apply migrations (production)
- `npm run seed` - create initial HM user and default products

## Environment
See `.env.example`. Timezone is fixed to Asia/Kolkata.

## Deploy (Render)
- Build: `npm install && npm run build && npx prisma generate && npx prisma migrate deploy`
- Start: `npm run start`
- Add `DATABASE_URL`, `JWT_SECRET`, `FRONTEND_URL`, `NODE_ENV=production`
