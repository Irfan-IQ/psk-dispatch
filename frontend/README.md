# Papa's Kitchen - Frontend

React + Vite + TypeScript + Tailwind SPA.

## Setup

```bash
cp .env.example .env
# set VITE_API_URL to your backend URL
npm install
npm run dev
```

## Scripts
- `npm run dev` - start dev server on :5173
- `npm run build` - typecheck + production build to `dist/`
- `npm run preview` - serve the production build

## Deploy (Vercel)
- Framework preset: Vite
- Build command: `npm run build`
- Output dir: `dist`
- Environment: `VITE_API_URL=https://<your-render-service>.onrender.com/api`

## SPA routing
`vercel.json` rewrites every request to `index.html` so deep links work.
