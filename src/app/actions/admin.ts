'use server';
import { z } from 'zod';
import { guarded, fail, type Result } from '@/lib/action';
import { createAdminClient } from '@/lib/supabase/server';

export async function adminActivate(fd: FormData): Promise<Result> {
  return guarded(null, async (ctx) => {
    if (!ctx.isSiteAdmin) return fail('Not authorized.');
    const p = z.object({ email: z.string().email(), plan: z.enum(['none', 'starter', 'growth', 'scale']) }).safeParse({ email: String(fd.get('email') ?? '').trim().toLowerCase(), plan: fd.get('plan') });
    if (!p.success) return fail(p.error.issues[0].message);
    let admin; try { admin = createAdminClient(); } catch { return fail('SUPABASE_SERVICE_ROLE_KEY is not configured.'); }
    const { data: m } = await admin.from('bb_org_members').select('org_id').ilike('email', p.data.email).limit(1).maybeSingle();
    if (!m) return fail('No account found for that email.');
    const { error } = await admin.from('bb_subscriptions').upsert({ org_id: m.org_id, plan: p.data.plan, status: p.data.plan === 'none' ? 'inactive' : 'active', source: 'admin', updated_at: new Date().toISOString() });
    if (error) return fail('Could not update the subscription.');
    return `Plan set to ${p.data.plan}.`;
  });
}
