# BookBot – reference audit, build checklist and verification report

Reference: botkeeper.com (public pages only; no authenticated area was accessed or bypassed). The reference was used as a design spec for layout, palette, typography, section order and depth. All copy, illustrations and the logo are original; no reference brand assets are used.

## Design system observed → implemented
| Item | Reference | BookBot |
|---|---|---|
| Headings / body | Oswald / PT Sans Narrow | same families via `@fontsource` (self-hosted) |
| Palette | teal #00a4bd, mint #01bda5, footer slate #33475b, soft bg #f2f5f8 | same tokens in `tailwind.config.ts` |
| Header | transparent over hero, solid on inner pages, dropdowns, mobile accordion | `components/site/Header.tsx` |
| Home | hero + overlapping card, 6-icon grid, guarantee, dark photo band, 2 image/text rows, black band, 3 blog cards, "why wait" CTA, footer | all 11 sections, original SVG art |

## Page inventory (public)
Home, Platform + 14 module pages, Pricing, About, Contact, Careers, Comparisons (index + 18), Case studies (index + 4), Blog (index + 6), Resources + amortization calculator, Knowledge base, Events, Accounting partners, Strategic partners, Press, Security, Legal, Privacy, Login, Signup, Forgot/Reset password.

## Application
Dashboard (Firm Insights), Onboarding, Clients, Smart Connect (CSV statements), Transaction Manager (import, rules + AI categorization, review queue), Auto Bank Rec, JE Automation (+CSV), Bot Review (anomaly detection), Close Tracker, Work (kanban), Activity Hub, Documents (Storage), Password Manager (AES-256-GCM vault), Transaction Insights, Team (roles, invites), Settings, Billing, Notifications, Admin (manual plan fallback).

## Deliberate deviations / things that differ from the reference
- Pricing: three plan cards ($47 / $57 / $97) as requested, no annual/monthly toggle (reference has four tiers). Plan names and limits are assumptions in `src/lib/plans.ts`.
- Case studies are labelled illustrative scenarios (fictional firms); no testimonials, awards, SOC 2 claims, leadership, offices or events are invented. Legal pages are templates, not legal advice.
- Comparisons are category-level with a "verify with vendor" note.

## What is NOT functional / not verified (honest list)
- **No live bank feeds.** Smart Connect stores account metadata; transactions come from CSV import or manual entry.
- **Gemini is untested against the live API** (no key supplied). Without `GEMINI_API_KEY` the app says so and queues items for review. Requests are schema-validated and hallucinated ids are dropped.
- **Stripe webhook untested against Stripe.** Signature verification and amount→plan mapping are unit-tested; the endpoint needs `STRIPE_WEBHOOK_SECRET` + `SUPABASE_SERVICE_ROLE_KEY`. A redirect alone never activates a plan; the admin page is the manual fallback.
- **The migration was not applied to the supplied Supabase project** (no DB credentials/service key). Run `001_init.sql` then `002_grants.sql` from `supabase/migrations/` in the SQL editor. The project is shared with another app, so every object is `bb_`-prefixed and the signup trigger only acts when `raw_user_meta_data.app = 'bookbot'`.
- Supabase email confirmation / redirect URLs must be set in the dashboard (see README).

## Verification performed
- `tsc --noEmit`, `next build`, `npm test` (engine unit tests).
- Migration + RLS assertions on a local Postgres 16 (`supabase/tests/`): tenant isolation, role gating, self-upgrade blocked, owner promotion blocked, invites, anon contact insert.
- Browser end-to-end (Playwright) against a local Supabase-equivalent stack (Postgres + PostgREST + a hand-written auth/storage stand-in, not real Supabase): signup, sandbox limits, CSV import/dedupe/validation, categorization, review queue, work, activity, close, billing links (`client_reference_id`), settings, team invites, notifications, admin hidden, logout/login, bank rec, bot review, vault (ciphertext at rest, not shown in UI), JE schedule + CSV, documents, contact form.
- Bug found and fixed by this testing: review Approve/Reject lost the clicked button's value (now a hidden field).
- Desktop and 390px mobile screenshots compared visually against the reference for home, pricing and a product page; not every page was pixel-compared.
