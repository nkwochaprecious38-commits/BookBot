import { getCtx, canUse, canWrite } from '@/lib/org';
import { listClients } from '@/lib/data';
import { runReview, setAnomaly, explainAnomaly } from '@/app/actions/app';
import { ActionForm, Submit, RowAction } from '@/components/app/Forms';
import Explain from '@/components/app/Explain';
import { PageHead, Pill, Table, Empty, Locked, ClientSelect, Stat } from '@/components/app/Bits';
import { money, dateFmt } from '@/lib/format';
export const metadata = { title: 'Bot Review' };
export default async function BotReview({ searchParams }: { searchParams: Promise<{ client?: string; show?: string }> }) {
  const ctx = await getCtx(); if (!canUse(ctx, 'bot-review')) return <Locked name="Bot Review" plan="Growth" />;
  const sp = await searchParams; const clients = await listClients(ctx); const w = canWrite(ctx);
  let q = ctx.supabase.from('bb_anomalies').select('*, clients:bb_clients(name), transactions:bb_transactions(description,amount,txn_date)').eq('org_id', ctx.orgId).order('created_at', { ascending: false }).limit(300);
  q = sp.show === 'all' ? q : q.eq('status', 'open'); if (sp.client) q = q.eq('client_id', sp.client);
  const { data } = await q; const rows = (data ?? []).sort((a, b) => ({ high: 0, medium: 1, low: 2 }[a.severity as 'high'] ?? 3) - ({ high: 0, medium: 1, low: 2 }[b.severity as 'high'] ?? 3));
  return (
    <>
      <PageHead title="Bot Review" sub="Automated ledger review: possible duplicates, amount outliers, sign mismatches and large uncategorized items. Every flag states why it was raised." />
      {w && <ActionForm action={runReview} className="card p-5 mb-6" reset={false}><div className="flex flex-wrap gap-3"><div className="min-w-[240px]"><ClientSelect clients={clients} required /></div><Submit pendingText="Scanning…">Run review</Submit></div></ActionForm>}
      <div className="grid gap-4 grid-cols-3 mb-6"><Stat label="Open flags" value={rows.filter((r) => r.status === 'open').length} /><Stat label="High severity" value={rows.filter((r) => r.severity === 'high' && r.status === 'open').length} tone="bad" /><Stat label="Cleared" value={rows.filter((r) => r.status !== 'open').length} /></div>
      <div className="flex gap-2 mb-3 text-[13px]"><a className="underline" href="/app/bot-review">Open only</a><a className="underline" href="/app/bot-review?show=all">Show all</a></div>
      {rows.length === 0 ? <Empty title="No flags" body="Run a review for a client to scan their ledger." /> : (
        <Table head={['Severity', 'Transaction', 'Client', 'Flag', 'Status', '']}>{rows.map((r) => { const t = r.transactions as { description: string; amount: number; txn_date: string } | null; return (
          <tr key={r.id}><td className="td"><Pill s={r.severity} /></td><td className="td max-w-[240px]"><span className="block truncate">{t?.description}</span><span className="text-[12px] text-[#6b7f94]">{dateFmt(t?.txn_date)} · {money(t?.amount)}</span></td><td className="td">{(r.clients as { name: string } | null)?.name}</td>
            <td className="td max-w-[320px]"><b className="text-[13px]">{r.kind.replace(/_/g, ' ')}</b><p className="text-[12px] text-[#516f90]">{r.detail}</p>{w && r.status === 'open' && <div className="mt-2"><Explain id={r.id} action={explainAnomaly} /></div>}</td><td className="td"><Pill s={r.status} /></td>
            <td className="td text-right">{w && r.status === 'open' && <div className="flex gap-2 justify-end"><RowAction action={setAnomaly} label="Resolve"><input type="hidden" name="id" value={r.id} /><input type="hidden" name="status" value="resolved" /></RowAction><RowAction action={setAnomaly} label="Dismiss"><input type="hidden" name="id" value={r.id} /><input type="hidden" name="status" value="dismissed" /></RowAction></div>}</td></tr>); })}</Table>)}
    </>
  );
}
