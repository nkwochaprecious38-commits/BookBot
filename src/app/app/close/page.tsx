import { getCtx, canUse, canWrite } from '@/lib/org';
import { toggleCloseItem, initClose } from '@/app/actions/app';
import { ActionForm, Submit } from '@/components/app/Forms';
import { PageHead, Empty, Locked } from '@/components/app/Bits';
import { CLOSE_STEPS } from '@/lib/close';
import { monthKey, pct } from '@/lib/format';
import { Check } from 'lucide-react';
export const metadata = { title: 'Close Tracker' };
export default async function Close({ searchParams }: { searchParams: Promise<{ period?: string }> }) {
  const ctx = await getCtx(); if (!canUse(ctx, 'close')) return <Locked name="Close Tracker" plan="Starter" />;
  const sp = await searchParams; const period = /^\d{4}-\d{2}$/.test(sp.period ?? '') ? sp.period! : monthKey(); const w = canWrite(ctx);
  const { data } = await ctx.supabase.from('bb_close_items').select('id,client_id,step,done,clients:bb_clients(name)').eq('org_id', ctx.orgId).eq('period', period);
  const items = data ?? [];
  const byClient = new Map<string, { name: string; steps: typeof items }>();
  items.forEach((i) => { const o = byClient.get(i.client_id) ?? { name: (i.clients as unknown as { name: string }).name, steps: [] }; o.steps.push(i); byClient.set(i.client_id, o); });
  const clientsArr = [...byClient.entries()].sort((a, b) => a[1].name.localeCompare(b[1].name));
  const total = items.length, done = items.filter((i) => i.done).length;
  const months = Array.from({ length: 6 }, (_, i) => { const d = new Date(); d.setUTCMonth(d.getUTCMonth() - i, 1); return monthKey(d); });
  return (
    <>
      <PageHead title="Close Tracker" sub={`Month-end status across the firm. ${total ? `${pct(done / total)} of all steps complete.` : ''}`} />
      <div className="flex flex-wrap gap-3 mb-5 items-center"><form className="flex gap-2"><select name="period" defaultValue={period} className="input !w-auto" aria-label="Month">{months.map((m) => <option key={m}>{m}</option>)}</select><button className="abtn abtn-ghost">View</button></form>
        {w && <ActionForm action={initClose} reset={false}><input type="hidden" name="period" value={period} /><Submit className="abtn">Create checklist for {period}</Submit></ActionForm>}</div>
      {clientsArr.length === 0 ? <Empty title={`No checklist for ${period}`} body="Create the checklist to generate the standard close steps for every active client." /> : (
        <div className="card overflow-x-auto"><table className="w-full min-w-[760px]"><thead><tr><th className="th">Client</th>{CLOSE_STEPS.map((s) => <th key={s} className="th text-center">{s}</th>)}<th className="th">Progress</th></tr></thead><tbody>{clientsArr.map(([id, c]) => { const d = c.steps.filter((s) => s.done).length; return (
          <tr key={id}><td className="td font-medium">{c.name}</td>{CLOSE_STEPS.map((s) => { const it = c.steps.find((x) => x.step === s); return <td key={s} className="td text-center">{it ? (w ? <form action={async () => { 'use server'; const fd = new FormData(); fd.set('id', it.id); fd.set('done', String(!it.done)); await toggleCloseItem(fd); }}><button aria-label={`${s}: ${it.done ? 'complete' : 'incomplete'}`} aria-pressed={it.done} className={`h-6 w-6 rounded border grid place-items-center mx-auto ${it.done ? 'bg-[#00a4bd] border-[#00a4bd] text-white' : 'border-[#9fb2c4] bg-white'}`}>{it.done && <Check size={14} />}</button></form> : (it.done ? '✓' : '–')) : '–'}</td>; })}
            <td className="td"><div className="flex items-center gap-2"><div className="h-2 w-20 rounded bg-[#e3eaf1]"><div className="h-2 rounded bg-[#00a4bd]" style={{ width: `${(d / CLOSE_STEPS.length) * 100}%` }} /></div><span className="text-[12px]">{d}/{CLOSE_STEPS.length}</span></div></td></tr>); })}</tbody></table></div>)}
    </>
  );
}
