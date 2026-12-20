import Link from 'next/link';
import { getCtx, aiCreditsUsed } from '@/lib/org';
import { count } from '@/lib/data';
import { PageHead, Stat, Pill } from '@/components/app/Bits';
import { BarSeries } from '@/components/app/Charts';
import { ONBOARDING } from '@/lib/close';
import { dateFmt, pct } from '@/lib/format';
export const metadata = { title: 'Firm Insights' };

export default async function Dashboard() {
  const ctx = await getCtx();
  const today = new Date().toISOString().slice(0, 10);
  const [clients, conns, txns, auto, review, flags, openTasks, overdue, used, act, steps, txnRows] = await Promise.all([
    count(ctx, 'clients', (q) => q.in('status', ['active', 'onboarding'])), count(ctx, 'connections'), count(ctx, 'transactions'),
    count(ctx, 'transactions', (q) => q.in('status', ['auto_posted', 'approved'])), count(ctx, 'transactions', (q) => q.eq('status', 'needs_review')),
    count(ctx, 'anomalies', (q) => q.eq('status', 'open')), count(ctx, 'tasks', (q) => q.neq('status', 'done')), count(ctx, 'tasks', (q) => q.neq('status', 'done').lt('due_date', today)),
    aiCreditsUsed(ctx),
    ctx.supabase.from('bb_activity').select('id,body,author_name,created_at,kind').eq('org_id', ctx.orgId).is('parent_id', null).order('created_at', { ascending: false }).limit(5),
    ctx.supabase.from('bb_onboarding_steps').select('step_key,done').eq('org_id', ctx.orgId),
    ctx.supabase.from('bb_transactions').select('txn_date,status').eq('org_id', ctx.orgId).gte('txn_date', new Date(Date.now() - 180 * 86400000).toISOString().slice(0, 10)).limit(10000),
  ]);
  const handled = txns - review;
  const rate = txns ? handled / txns : 0;
  const byMonth = new Map<string, number>(); (txnRows.data ?? []).forEach((t) => { const k = t.txn_date.slice(0, 7); byMonth.set(k, (byMonth.get(k) ?? 0) + 1); });
  const chart = [...byMonth.entries()].sort().map(([name, value]) => ({ name, value }));
  const manual = new Set((steps.data ?? []).filter((s) => s.done).map((s) => s.step_key));
  const auto_ = { client: clients > 0, account: conns > 0, import: txns > 0, categorize: auto > 0, invite: false, plan: ctx.limits.active };
  const doneCount = ONBOARDING.filter((o) => manual.has(o.key) || auto_[o.key as keyof typeof auto_]).length;
  const left = Math.max(0, ctx.limits.aiCredits - used);
  return (
    <>
      <PageHead title="Firm Insights" sub="A real-time view of your clients, automation and workload." />
      {doneCount < ONBOARDING.length && (
        <Link href="/app/onboarding" className="card p-4 mb-6 flex items-center justify-between gap-4 hover:shadow-card transition"><div><p className="font-semibold text-[#101d3d]">Finish setting up: {doneCount} of {ONBOARDING.length} steps complete</p><div className="mt-2 h-2 w-64 max-w-full rounded bg-[#e3eaf1]"><div className="h-2 rounded bg-[#00a4bd]" style={{ width: `${(doneCount / ONBOARDING.length) * 100}%` }} /></div></div><span className="abtn">Continue</span></Link>
      )}
      <div className="grid gap-4 grid-cols-2 lg:grid-cols-4">
        <Stat label="Active clients" value={clients} hint={`${Number.isFinite(ctx.limits.maxClients) ? `of ${ctx.limits.maxClients}` : 'unlimited'} on ${ctx.limits.name}`} />
        <Stat label="Connected accounts" value={conns} />
        <Stat label="Transactions" value={txns.toLocaleString()} hint={`${handled.toLocaleString()} handled`} />
        <Stat label="Automation rate" value={pct(rate)} tone={rate >= 0.85 ? 'good' : rate >= 0.6 ? 'warn' : undefined} hint="Not waiting for review" />
        <Stat label="Awaiting review" value={review} tone={review ? 'warn' : 'good'} />
        <Stat label="Open Bot Review flags" value={flags} tone={flags ? 'bad' : 'good'} />
        <Stat label="Open tasks" value={openTasks} hint={`${overdue} overdue`} tone={overdue ? 'bad' : undefined} />
        <Stat label="AI credits left" value={left.toLocaleString()} hint={`${used.toLocaleString()} of ${ctx.limits.aiCredits.toLocaleString()} used this month`} tone={left < ctx.limits.aiCredits * 0.1 ? 'warn' : undefined} />
      </div>
      <div className="grid gap-6 lg:grid-cols-[1.6fr_1fr] mt-6">
        <div className="card p-5"><h2 className="font-semibold text-[15px] text-[#101d3d] mb-3">Transactions by month</h2>{chart.length ? <BarSeries data={chart} /> : <p className="text-[14px] text-[#516f90] py-16 text-center">No transactions yet. <Link href="/app/transactions" className="text-teal font-semibold">Import some</Link> to see activity.</p>}</div>
        <div className="card p-5"><h2 className="font-semibold text-[15px] text-[#101d3d] mb-3">Recent activity</h2>
          {(act.data ?? []).length === 0 ? <p className="text-[14px] text-[#516f90]">No messages yet.</p> : <ul className="space-y-3">{act.data!.map((a) => <li key={a.id} className="text-[13px]"><p className="text-[#25364a] line-clamp-2">{a.body}</p><p className="text-[11px] text-[#6b7f94] mt-0.5">{a.author_name} · {dateFmt(a.created_at)} {a.kind === 'request' && <Pill s="open" />}</p></li>)}</ul>}
          <Link href="/app/activity" className="block mt-4 text-[13px] text-teal font-semibold">Open Activity Hub →</Link></div>
      </div>
    </>
  );
}
