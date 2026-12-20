// Single source of truth for pricing, limits and Stripe Payment Links.
export type PlanId = 'none' | 'starter' | 'growth' | 'scale';

export interface Plan {
  id: Exclude<PlanId, 'none'>;
  name: string;
  price: number;           // USD per license / month
  tagline: string;
  badge?: string;
  maxClients: number;      // Infinity = unlimited
  aiCredits: number;       // AI actions per calendar month
  modules: string[];       // module keys unlocked (see MODULES in app-nav)
  highlights: string[];
  link: string;
  cents: number;           // used to map webhook amounts to plans
}

export const PLANS: Plan[] = [
  {
    id: 'starter', name: 'Starter', price: 47, cents: 4700,
    tagline: 'Core automation for firms getting started',
    maxClients: 10, aiCredits: 500,
    modules: ['clients', 'connections', 'transactions', 'documents', 'work', 'activity', 'onboarding', 'close', 'insights'],
    highlights: ['Up to 10 client entities', '500 AI actions / month', 'Smart Connect, Transaction Manager, Documents, Work', 'Close Tracker & Activity Hub', 'Standard support'],
    link: process.env.NEXT_PUBLIC_STRIPE_LINK_STARTER ?? '#',
  },
  {
    id: 'growth', name: 'Growth', price: 57, cents: 5700, badge: 'Most Popular',
    tagline: 'Everything in Starter plus review automation',
    maxClients: 40, aiCredits: 3000,
    modules: ['clients', 'connections', 'transactions', 'documents', 'work', 'activity', 'onboarding', 'close', 'insights', 'bank-rec', 'bot-review', 'passwords'],
    highlights: ['Up to 40 client entities', '3,000 AI actions / month', 'Auto Bank Rec & Bot Review', 'Password Manager', 'Priority email support'],
    link: process.env.NEXT_PUBLIC_STRIPE_LINK_GROWTH ?? '#',
  },
  {
    id: 'scale', name: 'Scale', price: 97, cents: 9700, badge: 'Best for Scale',
    tagline: 'Unlimited clients and every module',
    maxClients: Infinity, aiCredits: 15000,
    modules: ['clients', 'connections', 'transactions', 'documents', 'work', 'activity', 'onboarding', 'close', 'insights', 'bank-rec', 'bot-review', 'passwords', 'je'],
    highlights: ['Unlimited client entities', '15,000 AI actions / month', 'JE Automation', 'Every module unlocked', 'Priority phone & email support'],
    link: process.env.NEXT_PUBLIC_STRIPE_LINK_SCALE ?? '#',
  },
];

// Orgs without an active subscription get a small sandbox so they can try the product.
export const SANDBOX = { maxClients: 2, aiCredits: 25, modules: ['clients', 'connections', 'transactions', 'documents', 'work', 'activity', 'onboarding', 'close', 'insights'] };

export function getPlan(id: string | null | undefined): Plan | null {
  return PLANS.find((p) => p.id === id) ?? null;
}
export function planByAmount(cents: number): Plan | null {
  return PLANS.find((p) => p.cents === cents) ?? null;
}
export function limitsFor(plan: string, status: string) {
  const p = status === 'active' ? getPlan(plan) : null;
  return p
    ? { name: p.name, maxClients: p.maxClients, aiCredits: p.aiCredits, modules: p.modules, active: true }
    : { name: 'Sandbox', ...SANDBOX, active: false };
}
export function paymentLink(plan: Plan, orgId: string, email?: string | null) {
  if (plan.link === '#') return '#';
  const u = new URL(plan.link);
  u.searchParams.set('client_reference_id', orgId);
  if (email) u.searchParams.set('prefilled_email', email);
  return u.toString();
}
