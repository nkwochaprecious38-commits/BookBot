# Deployment

## Hostinger (Node.js hosting: Business / Cloud, or a VPS)

BookBot is a standard Next.js 15 app (`output: 'standalone'`). Requires Node ≥ 20.

### Option A: Hostinger Node.js Web App (Git deploy)
1. hPanel → **Websites → Add website → Node.js Apps** → import the GitHub repository `nkwochaprecious38-commits/BookBot`.
2. Framework: **Next.js**. Node version: **20 or 22**.
3. Build command: `npm ci && npm run build`  ·  Start command: `npm start`  (reads `PORT`).
4. Add every variable from `.env.example` under **Environment variables** (the `NEXT_PUBLIC_*` ones must be present **at build time**, so set them before the first build and rebuild if you change them).
5. Deploy, then attach your domain and enable SSL (hPanel → SSL).
6. Update Supabase redirect URLs and the Stripe webhook endpoint to the production domain.

### Option B: VPS
```bash
git clone https://github.com/nkwochaprecious38-commits/BookBot.git && cd BookBot
cp .env.example .env.local && nano .env.local
npm ci && npm run build
# keep it running
npm i -g pm2 && PORT=3000 pm2 start "npm start" --name bookbot && pm2 save
```
Put Nginx/Caddy in front for TLS and proxy to `127.0.0.1:3000`. Standalone alternative: `node .next/standalone/server.js` (copy `public/` and `.next/static/` next to it).

## Vercel
Import the repo, add the same environment variables, deploy. No other config is needed.

## Post-deploy checklist
- [ ] `supabase/migrations/001_init.sql` and `002_grants.sql` applied
- [ ] Sign up → land on `/app`; log out → `/app` redirects to `/login`
- [ ] Stripe webhook shows 2xx deliveries (use Stripe's "Send test webhook")
- [ ] Complete a test-mode purchase → plan flips to active within seconds on `/app/billing`
- [ ] `GEMINI_API_KEY` set → run categorization on a client with unknown descriptions
- [ ] `VAULT_ENCRYPTION_KEY` backed up in a password manager
- [ ] Replace test Stripe links with live ones
