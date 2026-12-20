import { getCtx, canUse, canWrite } from '@/lib/org';
import { listClients } from '@/lib/data';
import { createSchedule, postSchedule, deleteSchedule } from '@/app/actions/app';
import { ActionForm, Submit, RowAction } from '@/components/app/Forms';
import { PageHead, Pill, Empty, Locked, ClientSelect } from '@/components/app/Bits';
import { money } from '@/lib/format';
import type { JeLine } from '@/lib/amortization';
export const metadata = { title: 'JE Automation' };
export default async function Je() {
  const ctx = await getCtx(); if (!canUse(ctx, 'je')) return <Locked name="JE Automation" plan="Scale" />;
  const clients = await listClients(ctx); const w = canWrite(ctx);
  const { data } = await ctx.supabase.from('bb_journal_schedules').select('*, clients:bb_clients(name)').eq('org_id', ctx.orgId).order('created_at', { ascending: false });
  return (
    <>
      <PageHead title="JE Automation" sub="Generate loan amortization, prepaid-expense and depreciation journal entries. All math is exact to the cent; the final period absorbs rounding." />
      {w && <ActionForm action={createSchedule} className="card p-5 mb-6"><div className="grid gap-3 md:grid-cols-4"><select name="kind" className="input" aria-label="Type"><option value="loan">Loan (level payment)</option><option value="prepaid">Prepaid expense (straight-line)</option><option value="depreciation">Depreciation (straight-line)</option></select><input name="name" required placeholder="Name (e.g. Truck loan)" className="input" /><ClientSelect clients={clients} allowNone /><input name="start_date" type="date" required className="input" aria-label="Start date" />
        <input name="principal" type="number" step="0.01" min="0.01" required placeholder="Amount ($)" className="input" /><input name="annual_rate" type="number" step="0.01" min="0" placeholder="Annual rate % (loans)" className="input" /><input name="periods" type="number" min="1" max="480" required placeholder="Periods (months)" className="input" /><span />
        <input name="debit_account" required placeholder="Debit account (loans: liability, e.g. Loan payable)" className="input md:col-span-2" /><input name="credit_account" required placeholder="Credit account (e.g. Cash / Prepaid)" className="input md:col-span-2" /></div><div className="mt-3"><Submit>Generate schedule</Submit></div></ActionForm>}
      {(data ?? []).length === 0 ? <Empty title="No schedules yet" body="Create a schedule to generate its journal entries." /> : (
        <div className="space-y-4">{data!.map((s) => { const e = s.entries as JeLine[]; return (
          <details key={s.id} className="card"><summary className="p-4 flex flex-wrap items-center gap-x-6 gap-y-2 cursor-pointer list-none"><div><p className="font-semibold text-[#101d3d]">{s.name}</p><p className="text-[12px] text-[#6b7f94]">{(s.clients as { name: string } | null)?.name ?? 'No client'} · {s.kind} · {s.periods} periods{s.kind === 'loan' ? ` @ ${s.annual_rate}%` : ''}</p></div><span className="text-[14px] font-semibold tabular-nums">{money(s.principal)}</span><Pill s={s.status} /><div className="ml-auto flex gap-2 items-center"><a className="text-[12px] font-semibold px-2.5 py-1 rounded border border-[#cbd6e2]" href={`/app/je/${s.id}/csv`}>Export CSV</a>{w && s.status === 'draft' && <RowAction action={postSchedule} label="Mark posted"><input type="hidden" name="id" value={s.id} /></RowAction>}{w && <RowAction action={deleteSchedule} label="Delete" danger confirm="Delete schedule?"><input type="hidden" name="id" value={s.id} /></RowAction>}</div></summary>
            <div className="max-h-80 overflow-auto border-t border-[#eef2f6]"><table className="w-full"><thead><tr>{['#', 'Date', 'Debit', 'Credit', 'Amount', 'Memo'].map((h) => <th key={h} className="th sticky top-0">{h}</th>)}</tr></thead><tbody>{e.map((l, i) => <tr key={i}><td className="td">{l.period}</td><td className="td">{l.date}</td><td className="td">{l.debit}</td><td className="td">{l.credit}</td><td className="td tabular-nums">{money(l.amount)}</td><td className="td text-[#6b7f94]">{l.memo}</td></tr>)}</tbody></table></div></details>); })}</div>)}
    </>
  );
}
