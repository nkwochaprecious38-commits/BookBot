# BookBot

AI bookkeeping automation for accounting firms: a full marketing site **and** a working multi-tenant application.

Stack: Next.js 15 (App Router) · React 19 · TypeScript · Tailwind CSS · Supabase (Auth, Postgres + RLS, Storage) · Google Gemini · Stripe Payment Links.

## What's inside

| Area | What it is |
|---|---|
| Marketing site | Home, Platform overview + 14 module pages, Pricing (+ savings calculator), About, Contact, Careers, Comparisons (18), Case studies, Blog, Resources + free amortization tool, Knowledge base, Events, Partner pages, Press kit, Security, Legal, Privacy |
| Auth | Sign-up, login, logout, password recovery/reset, protected `/app` routes (middleware + server checks) |
| Application (`/app`) | Firm Insights, Clients & users, Smart Connect, Transaction Manager (rules + Gemini), Auto Bank Rec, JE Automation, Bot Review, Close Tracker, Work, Activity Hub, Documents, Password Manager, Transaction Insights, Onboarding, Team, Settings, Billing, Notifications |
| Billing | 3 plans ($47 / $57 / $97 per license per month) via Stripe Payment Links, activated **only** by a signature-verified webhook (or trusted admin action) |

See [`docs/AUDIT.md`](docs/AUDIT.md) for the reference audit and implementation checklist, and [`docs/DEPLOYMENT.md`](docs/DEPLOYMENT.md) for Hostinger/Vercel.

## Quick start

```bash
npm install
cp .env.example .env.local     # fill in values (see below)
# 1. Supabase: SQL Editor → paste & run supabase/migrations/001_init.sql, then 002_grants.sql
npm run dev                    # http://localhost:3000
npm test                       # engine / security unit tests
npm run build && npm start     # production
```

## Environment variables

| Variable | Where | Required | Purpose |
|---|---|---|---|
| `NEXT_PUBLIC_SITE_URL` | public | yes | Canonical URL; used in auth email links |
| `NEXT_PUBLIC_SUPABASE_URL` | public | yes | Supabase project URL |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | public | yes | Supabase anon (publishable) key. Safe in the browser; data is protected by RLS |
| `NEXT_PUBLIC_STRIPE_LINK_STARTER/GROWTH/SCALE` | public | yes | Stripe Payment Links for each plan |
| `SUPABASE_SERVICE_ROLE_KEY` | **server** | for billing | Used only by the Stripe webhook and `/app/admin`. Never expose |
| `STRIPE_WEBHOOK_SECRET` | **server** | for billing | `whsec_…` signing secret of the webhook endpoint |
| `GEMINI_API_KEY` / `GEMINI_MODEL` | **server** | for AI | Without it, categorization still runs on rules and unresolved items go to review |
| `VAULT_ENCRYPTION_KEY` | **server** | for vault | 32 random bytes, base64: `openssl rand -base64 32`. **Back it up**: lost key = unrecoverable secrets |
| `ADMIN_EMAILS` | **server** | optional | Comma-separated emails that may use `/app/admin` |
| `NEXT_PUBLIC_CONTACT_EMAIL` | public | optional | Shown nowhere by default |

## Supabase setup

1. Run `supabase/migrations/001_init.sql` once, then `002_grants.sql` (required on projects that do not auto-grant new tables to the API roles). Every object is prefixed `bb_` so it can share a project with other apps; the sign-up trigger only acts on users created with `app = 'bookbot'` metadata.
2. Auth → URL configuration: add your site URL and `https://YOUR-DOMAIN/auth/callback` as redirect URLs.
3. Auth → Providers → Email: choose whether to require email confirmation (the app handles both).
4. The migration creates the private `bb-documents` storage bucket and its policies.

Verification of the schema: `supabase/tests/` contains a stub of Supabase's `auth`/`storage` schemas plus RLS assertions (tenant isolation, viewer read-only, no self-upgrade of subscriptions, invite flow).

## Stripe setup

1. Payment Links already exist for the three plans. Each link should be a **recurring** monthly price of $47 / $57 / $97 in USD (the webhook maps `amount_total` to the plan; multiples of a price are treated as multiple licenses).
2. Add a webhook endpoint `https://YOUR-DOMAIN/api/stripe/webhook` for: `checkout.session.completed`, `customer.subscription.updated`, `customer.subscription.deleted`, `invoice.payment_failed`. Put its signing secret in `STRIPE_WEBHOOK_SECRET`.
3. The app appends `client_reference_id=<firm id>` and `prefilled_email` to each link so the payment can be tied to the right firm.
4. Switch the three `NEXT_PUBLIC_STRIPE_LINK_*` values to live links when going live.

## Honest limitations

* **Bank feeds**: Smart Connect is an account register with manually entered balances plus CSV import. Live institution feeds require a data-aggregation partner (not configured).
* **Statements**: Auto Bank Rec reconciles CSV statements; PDF parsing is not implemented.
* **GL write-back / client portal**: not implemented (listed as roadmap on the Strategic Partners page).
* **AI**: needs `GEMINI_API_KEY`. Not verified against the live Gemini API in development (no key supplied); the request/response handling is schema-validated and covered by the fallback path.
* **Team invites** are saved in the database; no invitation email is sent. The invitee signs up with the same address and joins automatically.
* **Compliance claims**: no SOC 2 or similar is claimed. Case studies are labelled illustrative scenarios, not testimonials.
* **Legal pages** are templates and need counsel review.
