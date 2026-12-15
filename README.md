# Papa's Kitchen - Dispatch Management System

Production-ready web application to record and monitor daily product dispatches across four sales channels: **WhatsApp**, **Shopify**, **Official Website**, and **Local Orders**.

- **Admin** records daily dispatches on dedicated channel pages.
- **Head Monitor** sees today's activity, any previous date, any month, or any custom date range, with product-wise and channel-wise breakdowns, CSV exports, product management, admin management, and audit logs.

No customer data is collected — the unit of business data is the dispatch entry (product, quantity, channel, date).

---

## Repository layout

```
backend/   Node.js + Express + TypeScript + Prisma + PostgreSQL (deploy: Render)
frontend/  React + Vite + TypeScript + Tailwind (deploy: Vercel)
```

---

## Local development

### 1. Database

Create a PostgreSQL database locally or use a hosted one. Copy its URL.

### 2. Backend

```bash
cd backend
cp .env.example .env
# set DATABASE_URL, JWT_SECRET, FRONTEND_URL=http://localhost:5173,
#     INITIAL_HEAD_MONITOR_USERNAME, INITIAL_HEAD_MONITOR_PASSWORD
npm install
npm run prisma:generate
npm run prisma:dev   # creates schema and generates migrations
npm run seed         # creates the initial Head Monitor and default products
npm run dev          # http://localhost:4000
```

### 3. Frontend

```bash
cd frontend
cp .env.example .env
# set VITE_API_URL=http://localhost:4000/api
npm install
npm run dev          # http://localhost:5173
```

Sign in with the Head Monitor credentials from `.env`. From the Administrators page, create one or more admin accounts for day-to-day data entry.

---

## Production deployment

### PostgreSQL

Use any managed Postgres (Render, Neon, Supabase, RDS). Enable backups and persistent storage. Grab the connection string.

### Backend on Render

1. Push this repo to GitHub.
2. In Render, click **New → Blueprint**, pick the repo. Render reads `backend/render.yaml`.
3. In the Render service's **Environment** tab, set:
   - `DATABASE_URL` - the Postgres connection string
   - `FRONTEND_URL` - the deployed frontend URL (e.g. `https://psk-dispatch.vercel.app`)
   - `INITIAL_HEAD_MONITOR_USERNAME`, `INITIAL_HEAD_MONITOR_PASSWORD`, `INITIAL_HEAD_MONITOR_NAME`
   - `JWT_SECRET` - leave Render to generate, or paste your own long random string
4. On first deploy, after the service goes live, run `npm run seed` via Render's shell to create the initial Head Monitor and default products (only needed once).

### Frontend on Vercel

1. In Vercel, **Import Project** from this repo.
2. **Root Directory**: `frontend`
3. **Framework**: Vite (auto-detected)
4. **Environment Variables**: `VITE_API_URL=https://<your-render-service>.onrender.com/api`
5. Deploy. `vercel.json` handles SPA routing.

---

## Core features

| Area | What it covers |
|---|---|
| Auth | JWT, bcrypt, HttpOnly cookie, rate-limited login |
| Roles | `HEAD_MONITOR` (full) and `ADMIN` (dispatch recording); enforced on the backend |
| Admin dashboard | Four channel cards (today's quantity + entry count), recent entries |
| Channel pages | `/admin/dispatch/{whatsapp,shopify,website,local}` with product select, quantity, date |
| Dispatch history | Server-side filters: date, range, product, channel, pagination |
| Head Monitor overview | Date-aware: today, yesterday, any date, this/prev month, custom range |
| Daily reports | Totals, channel split, product split, every entry for that day |
| Monthly reports | Channel share, product × channel matrix, daily trend, insights, CSV export |
| Custom range | Start + end date, same breakdowns as monthly |
| Product / channel detail | Date-ranged analytics with daily trend and entry list |
| Product management | Add, edit, activate/deactivate; inactive products stay in history only |
| User management | Head Monitor creates and edits admins (never customers) |
| Audit logs | Every create/update/delete/activate/deactivate/password change |
| CSV export | Daily, monthly, custom, product, channel |

All business dates run in **Asia/Kolkata**. Timestamps are stored in UTC; `dispatchDate` is a Postgres `DATE` so day arithmetic is exact. Monthly reports cover the full calendar month; custom ranges are inclusive on both ends.

---

## Scripts

Backend
- `npm run dev` - watch mode
- `npm run build` - compile to `dist/`
- `npm run start` - run compiled server
- `npm run prisma:migrate` - apply migrations (production)
- `npm run prisma:dev` - create/apply migrations (local)
- `npm run seed` - initial HM + default products

Frontend
- `npm run dev`
- `npm run build`
- `npm run preview`

---

## Security

- bcrypt password hashing (10 rounds)
- JWT in HttpOnly cookie + Authorization header fallback
- Login rate limit (20 attempts / 10 min / IP)
- Helmet headers, restricted CORS to `FRONTEND_URL`
- Zod validation on every mutating endpoint
- Role enforcement in middleware; UI hints are not security
- No public registration; Head Monitor creates all accounts
- Audit log for every write

---

## Acceptance checklist

- [x] Admins record dispatches on four channel pages; each submission is a separate record
- [x] Head Monitor sees today's total and can drill down by channel and product
- [x] Head Monitor selects any previous date and sees accurate historical data
- [x] Head Monitor sees month totals, switches month/year, and gets product × channel matrix
- [x] Custom date range inclusive of start and end
- [x] Product-wise detail with daily trend and historical entries
- [x] Channel-wise detail with daily trend and historical entries
- [x] All totals calculated server-side from Postgres
- [x] Inactive products hidden from new dispatches but kept in history
- [x] Role-based access enforced on the backend
- [x] Audit logs for every mutation
- [x] CSV export for daily, monthly, custom, product, channel
- [x] Responsive on mobile, tablet, desktop
- [x] Asia/Kolkata handling, no off-by-one day
- [x] No customer data collected anywhere
