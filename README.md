
# Chesterfield Property Management — Next.js site

Next.js 14 (App Router) + Tailwind site for Chesterfield Property Management.

## Local dev
```bash
npm install
npm run dev
# open http://localhost:3000
```

## Environment variables (optional)
- `NEXT_PUBLIC_CALENDLY_URL` — your Calendly/Cal.com 15‑min link (for the scheduler modal).

Set on Vercel: Project → Settings → Environment Variables.

## Deploy on Vercel
- Import this repo into Vercel.
- **Root Directory:** leave blank (use repository root).
- Build command: `next build` (auto)
- Output: `.next` (auto)
