import 'server-only';
import { redirect } from 'next/navigation';
import { createClient } from './supabase/server';
import { limitsFor } from './plans';
import { monthKey } from './format';

export interface Ctx {
  supabase: Awaited<ReturnType<typeof createClient>>;
  user: { id: string; email: string };
  orgId: string; orgName: string; role: 'owner' | 'admin' | 'member' | 'viewer'; fullName: string;
  sub: { plan: string; status: string; licenses: number; current_period_end: string | null };
  limits: ReturnType<typeof limitsFor>;
  isSiteAdmin: boolean;
}

/** Resolves the signed-in user's organisation. Redirects to /login when unauthenticated. */
export async function getCtx(): Promise<Ctx> {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect('/login');
  const { data: m } = await supabase.from('bb_org_members').select('org_id, role, full_name, organizations:bb_organizations(name)').eq('user_id', user.id).limit(1).maybeSingle();
  if (!m) redirect('/login?error=no-organisation');
  const { data: s } = await supabase.from('bb_subscriptions').select('plan,status,licenses,current_period_end').eq('org_id', m.org_id).maybeSingle();
  const sub = s ?? { plan: 'none', status: 'inactive', licenses: 1, current_period_end: null };
  const admins = (process.env.ADMIN_EMAILS ?? '').split(',').map((e) => e.trim().toLowerCase()).filter(Boolean);
  return {
    supabase, user: { id: user.id, email: user.email ?? '' }, orgId: m.org_id, role: m.role as Ctx['role'],
    orgName: (m.organizations as unknown as { name: string } | null)?.name ?? 'My Firm', fullName: m.full_name ?? user.email ?? '',
    sub, limits: limitsFor(sub.plan, sub.status), isSiteAdmin: admins.includes((user.email ?? '').toLowerCase()),
  };
}

export async function aiCreditsUsed(ctx: Ctx) {
  const start = `${monthKey()}-01T00:00:00Z`;
  const { data } = await ctx.supabase.from('bb_usage_events').select('units').eq('org_id', ctx.orgId).gte('created_at', start);
  return (data ?? []).reduce((a, r) => a + (r.units as number), 0);
}
/** Returns remaining AI credits this month. */
export async function aiCreditsLeft(ctx: Ctx) { return Math.max(0, ctx.limits.aiCredits - (await aiCreditsUsed(ctx))); }
export async function spendCredits(ctx: Ctx, kind: string, units: number) {
  await ctx.supabase.from('bb_usage_events').insert({ org_id: ctx.orgId, kind, units });
}
export const canUse = (ctx: Ctx, mod: string) => ctx.limits.modules.includes(mod);
export const canWrite = (ctx: Ctx) => ctx.role !== 'viewer';
export async function notify(ctx: Ctx, title: string, body?: string, href?: string) {
  await ctx.supabase.from('bb_notifications').insert({ org_id: ctx.orgId, user_id: null, title, body, href });
}
