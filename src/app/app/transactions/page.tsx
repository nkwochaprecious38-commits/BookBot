import Link from 'next/link';
import { getCtx, canUse, canWrite, aiCreditsLeft } from '@/lib/org';
import { listClients } from '@/lib/data';
import { aiConfigured } from '@/lib/ai';
import { importTransactions, addTransaction, categorize, reviewTransaction, bulkApprove, deleteTransaction } from '@/app/actions/app';
import { ActionForm, Submit, RowAction, ReviewForm } from '@/components/app/Forms';
import { PageHead, Pill, Table, Empty, Locked, ClientSelect } from '@/components/app/Bits';
import { CATEGORIES } from '@/lib/categories';
import { money, dateFmt, pct } from '@/lib/format';
export const metadata = { title: 'Transaction Manager' };

export default async function Transactions({ searchParams }: { searchParams: Promise<{ client?: string; status?: string }> }) {
  const ctx = await getCtx(); if (!canUse(ctx, 'transactions')) return <Locked name="Transaction Manager" plan="Starter" />;
  const sp = await searchParams; const w = canWrite(ctx);
  const clients = await listClients(ctx); const credits = await aiCreditsLeft(ctx);
  let q = ctx.supabase.from('bb_transactions').select('*, clients:bb_clients(name)').eq('org_id', ctx.orgId).order('txn_date', { ascending: false }).limit(200);
  if (sp.client) q = q.eq('client_id', sp.client); if (sp.status) q = q.eq('status', sp.status);
  const { data } = await q; const rows = data ?? [];
  const { data: conns } = await ctx.supabase.from('bb_connections').select('id,account_name,client_id').eq('org_id', ctx.orgId);
  const tabs = [['', 'All'], ['uncategorized', 'Uncategorized'], ['needs_review', 'Review queue'], ['auto_posted', 'Auto-posted'], ['approved', 'Approved']];
  const href = (st: string) => `/app/transactions?${new URLSearchParams({ ...(sp.client ? { client: sp.client } : {}), ...(st ? { status: st } : {}) })}`;
  return (
    <>
      <PageHead title="Transaction Manager" sub={`Rules categorize the obvious items; AI handles ambiguous ones; anything under ${pct(0.9)} confidence waits for your review. ${aiConfigured() ? `AI credits left this month: ${credits.toLocaleString()}.` : 'AI is not configured on this server, so only rules and manual review run.'}`} />
      {w && clients.length > 0 && (
        <div className="grid gap-4 lg:grid-cols-2 mb-6">
          <ActionForm action={importTransactions} className="card p-5"><h2 className="font-semibold text-[14px] mb-3">Import CSV</h2>
            <div className="grid gap-3 sm:grid-cols-2"><ClientSelect clients={clients} required /><select name="connection_id" className="input" aria-label="Account"><option value="">Any account</option>{(conns ?? []).map((c) => <option key={c.id} value={c.id}>{c.account_name}</option>)}</select></div>
            <input type="file" name="file" accept=".csv,text/csv" className="input mt-3" aria-label="CSV file" /><textarea name="text" rows={3} placeholder={'…or paste rows: date,description,amount\n2026-11-03,ADOBE *CREATIVE CLOUD,-54.99'} className="input mt-3 font-mono text-[12px]" />
            <div className="mt-3 flex items-center gap-3"><Submit>Import</Submit><a href="/templates/statement-template.csv" download className="text-[13px] text-teal font-semibold">Download template</a></div></ActionForm>
          <div className="card p-5 space-y-5">
            <ActionForm action={categorize}><h2 className="font-semibold text-[14px] mb-3">Categorize uncategorized transactions</h2><div className="flex gap-3"><div className="flex-1"><ClientSelect clients={clients} required /></div><Submit pendingText="Categorizing…">Run categorization</Submit></div><p className="text-[12px] text-[#6b7f94] mt-2">Rules run first and are free. Only unresolved items spend AI credits.</p></ActionForm>
            <ActionForm action={addTransaction} reset><h2 className="font-semibold text-[14px] mb-3">Add one manually</h2><div className="grid gap-3 sm:grid-cols-4"><ClientSelect clients={clients} required /><input name="txn_date" type="date" required className="input" /><input name="description" required placeholder="Description" className="input" /><input name="amount" type="number" step="0.01" required placeholder="Amount (− = out)" className="input" /></div><div className="mt-3"><Submit className="abtn abtn-ghost">Add transaction</Submit></div></ActionForm>
          </div>
        </div>
      )}
      <div className="flex flex-wrap items-center gap-2 mb-3">
        {tabs.map(([k, l]) => <Link key={k} href={href(k)} className={`text-[13px] px-3 py-1.5 rounded-full border ${(sp.status ?? '') === k ? 'bg-[#101d3d] text-white border-[#101d3d]' : 'bg-white border-[#cbd6e2] text-[#33475b]'}`}>{l}</Link>)}
        <form className="ml-auto"><select name="client" defaultValue={sp.client ?? ''} className="input !w-auto" aria-label="Filter by client"><option value="">All clients</option>{clients.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}</select>{sp.status && <input type="hidden" name="status" value={sp.status} />}<button className="abtn abtn-ghost ml-2">Filter</button></form>
        {w && sp.status === 'needs_review' && <ActionForm action={bulkApprove} reset={false}><Submit className="abtn abtn-ghost">Approve all suggestions ≥ 70%</Submit></ActionForm>}
      </div>
      {rows.length === 0 ? <Empty title="No transactions here" body="Import a CSV or add a transaction to get started." /> : (
        <Table head={['Date', 'Description', 'Client', 'Amount', 'Category', 'Confidence', 'Status', '']}>{rows.map((t) => (
          <tr key={t.id}><td className="td whitespace-nowrap">{dateFmt(t.txn_date)}</td><td className="td max-w-[260px]"><span className="block truncate" title={t.description}>{t.description}</span>{t.reasoning && <span className="block text-[11px] text-[#6b7f94] truncate" title={t.reasoning}>{t.reasoning}</span>}</td><td className="td">{(t.clients as { name: string } | null)?.name}</td><td className={`td tabular-nums ${Number(t.amount) < 0 ? '' : 'text-[#0b7a52]'}`}>{money(t.amount)}</td>
            <td className="td">{t.status === 'needs_review' && w ? (
              <ReviewForm action={reviewTransaction} id={t.id} suggested={t.ai_category && t.ai_category !== 'Uncategorized' ? t.ai_category : ''} categories={CATEGORIES.filter((c) => c !== 'Uncategorized')} />
            ) : (t.category ?? <span className="text-[#9fb2c4]">—</span>)}</td>
            <td className="td tabular-nums">{t.confidence != null ? pct(Number(t.confidence)) : '—'}</td><td className="td"><Pill s={t.status} /></td><td className="td">{w && <RowAction action={deleteTransaction} label="×" danger confirm="Delete this transaction?"><input type="hidden" name="id" value={t.id} /></RowAction>}</td></tr>))}</Table>)}
      <p className="text-[12px] text-[#6b7f94] mt-3">Showing up to 200 most recent transactions.</p>
    </>
  );
}
