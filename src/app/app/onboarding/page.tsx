import Link from 'next/link';
import { Check } from 'lucide-react';
import { getCtx, canUse } from '@/lib/org';
import { count } from '@/lib/data';
import { toggleStep } from '@/app/actions/app';
import { RowAction } from '@/components/app/Forms';
import { PageHead, Locked } from '@/components/app/Bits';
import { ONBOARDING } from '@/lib/close';
export const metadata = { title: 'Onboarding' };
export default async function Onboarding() {
  const ctx = await getCtx(); if (!canUse(ctx, 'onboarding')) return <Locked name="Onboarding" plan="Starter" />;
  const [c, a, t, auto, members, manual] = await Promise.all([
    count(ctx, 'clients'), count(ctx, 'connections'), count(ctx, 'transactions'), count(ctx, 'transactions', (q) => q.in('status', ['auto_posted', 'approved'])),
    ctx.supabase.from('bb_org_members').select('user_id', { count: 'exact', head: true }).eq('org_id', ctx.orgId),
    ctx.supabase.from('bb_onboarding_steps').select('step_key,done').eq('org_id', ctx.orgId),
  ]);
  const proof: Record<string, boolean> = { client: c > 0, account: a > 0, import: t > 0, categorize: auto > 0, invite: (members.count ?? 1) > 1, plan: ctx.limits.active };
  const flags = new Map((manual.data ?? []).map((m) => [m.step_key, m.done]));
  const items = ONBOARDING.map((o) => ({ ...o, done: proof[o.key] || flags.get(o.key) === true, auto: proof[o.key] }));
  const n = items.filter((i) => i.done).length;
  return (
    <>
      <PageHead title="Getting started" sub={`${n} of ${items.length} steps complete. Steps complete automatically when the data exists, or you can check them off yourself.`} />
      <div className="mb-6 h-2 rounded bg-[#e3eaf1] max-w-xl"><div className="h-2 rounded bg-[#00a4bd] transition-all" style={{ width: `${(n / items.length) * 100}%` }} /></div>
      <ol className="card divide-y divide-[#eef2f6] max-w-2xl">{items.map((i, idx) => (
        <li key={i.key} className="flex items-center gap-4 p-4"><span className={`h-7 w-7 rounded-full grid place-items-center text-[13px] font-semibold shrink-0 ${i.done ? 'bg-[#00a4bd] text-white' : 'bg-[#eaf0f6] text-[#33475b]'}`}>{i.done ? <Check size={15} /> : idx + 1}</span>
          <div className="flex-1"><p className={`text-[15px] ${i.done ? 'text-[#6b7f94] line-through' : 'font-medium text-[#101d3d]'}`}>{i.label}</p></div>
          {!i.done && <Link href={i.href} className="abtn !py-1.5 !text-[13px]">Go</Link>}
          {!i.auto && <RowAction action={toggleStep} label={i.done ? 'Undo' : 'Mark done'}><input type="hidden" name="key" value={i.key} /><input type="hidden" name="done" value={String(!i.done)} /></RowAction>}</li>))}</ol>
    </>
  );
}
