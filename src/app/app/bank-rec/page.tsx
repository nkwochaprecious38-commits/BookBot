import { getCtx, canUse, canWrite } from '@/lib/org';
import { listClients } from '@/lib/data';
import { runReconciliation, resolveReconciliation } from '@/app/actions/app';
import { ActionForm, Submit, RowAction } from '@/components/app/Forms';
import { PageHead, Pill, Empty, Locked, ClientSelect } from '@/components/app/Bits';
import { money, dateFmt } from '@/lib/format';
export const metadata = { title: 'Auto Bank Rec' };
type L = { date: string; description: string; amount: number };
export default async function BankRec() {
  const ctx = await getCtx(); if (!canUse(ctx, 'bank-rec')) return <Locked name="Auto Bank Rec" plan="Growth" />;
  const clients = await listClients(ctx); const w = canWrite(ctx);
  const { data: conns } = await ctx.supabase.from('bb_connections').select('id,account_name').eq('org_id', ctx.orgId);
  const { data } = await ctx.supabase.from('bb_reconciliations').select('*, clients:bb_clients(name)').eq('org_id', ctx.orgId).order('created_at', { ascending: false }).limit(25);
  return (
    <>
      <PageHead title="Auto Bank Rec" sub="Upload a statement CSV. Lines are matched one-to-one to ledger transactions with the same amount (to the cent) within five days." />
      {w && <ActionForm action={runReconciliation} className="card p-5 mb-6"><div className="grid gap-3 md:grid-cols-3"><ClientSelect clients={clients} required /><select name="connection_id" className="input" aria-label="Account"><option value="">All accounts</option>{(conns ?? []).map((c) => <option key={c.id} value={c.id}>{c.account_name}</option>)}</select><input type="file" name="file" accept=".csv,text/csv" className="input" aria-label="Statement CSV" /></div><textarea name="text" rows={3} placeholder="…or paste statement rows: date,description,amount" className="input mt-3 font-mono text-[12px]" /><div className="mt-3"><Submit pendingText="Matching…">Run reconciliation</Submit></div></ActionForm>}
      {(data ?? []).length === 0 ? <Empty title="No reconciliations yet" body="Import transactions for a client first, then upload that period’s statement." /> : (
        <div className="space-y-4">{data!.map((r) => (
          <details key={r.id} className="card group" open={r.status === 'open' && data![0].id === r.id}>
            <summary className="p-4 flex flex-wrap items-center gap-x-6 gap-y-2 cursor-pointer list-none">
              <div className="min-w-[160px]"><p className="font-semibold text-[#101d3d]">{(r.clients as { name: string } | null)?.name}</p><p className="text-[12px] text-[#6b7f94]">Period ending {dateFmt(r.period_end)}</p></div>
              <div className="text-[13px]"><span className="text-[#6b7f94]">Statement</span> <b className="tabular-nums">{money(r.statement_balance)}</b></div><div className="text-[13px]"><span className="text-[#6b7f94]">Ledger</span> <b className="tabular-nums">{money(r.ledger_balance)}</b></div>
              <div className="text-[13px]"><span className="text-[#6b7f94]">Variance</span> <b className={`tabular-nums ${Number(r.variance) === 0 ? 'text-[#0b7a52]' : 'text-[#b42318]'}`}>{money(r.variance)}</b></div><div className="text-[13px]"><span className="text-[#6b7f94]">Matched</span> <b>{r.matched_count}</b></div>
              <div className="ml-auto flex items-center gap-3"><Pill s={r.status} />{w && r.status === 'open' && <RowAction action={resolveReconciliation} label="Mark resolved"><input type="hidden" name="id" value={r.id} /></RowAction>}</div>
            </summary>
            <div className="grid gap-4 md:grid-cols-2 p-4 pt-0 border-t border-[#eef2f6]">
              {[['On statement only', r.unmatched_statement as L[]], ['In ledger only', r.unmatched_ledger as L[]]].map(([t, list]) => (
                <div key={t as string} className="pt-4"><h3 className="text-[13px] font-semibold mb-2">{t as string} ({(list as L[]).length})</h3>{(list as L[]).length === 0 ? <p className="text-[13px] text-[#0b7a52]">Nothing unmatched.</p> : <ul className="text-[13px] divide-y divide-[#eef2f6]">{(list as L[]).slice(0, 50).map((l, i) => <li key={i} className="py-1.5 flex justify-between gap-3"><span className="truncate">{dateFmt(l.date)} · {l.description}</span><span className="tabular-nums">{money(l.amount)}</span></li>)}</ul>}</div>))}
            </div>
          </details>))}</div>)}
    </>
  );
}
