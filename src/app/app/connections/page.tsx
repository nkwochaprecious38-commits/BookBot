import { getCtx, canUse, canWrite } from '@/lib/org';
import { listClients } from '@/lib/data';
import { addConnection, updateConnection, deleteConnection } from '@/app/actions/app';
import { ActionForm, Submit, RowAction } from '@/components/app/Forms';
import { PageHead, Pill, Table, Empty, Locked, ClientSelect, Stat } from '@/components/app/Bits';
import { money, dateFmt } from '@/lib/format';
export const metadata = { title: 'Smart Connect' };
export default async function Connections() {
  const ctx = await getCtx(); if (!canUse(ctx, 'connections')) return <Locked name="Smart Connect" plan="Starter" />;
  const clients = await listClients(ctx); const w = canWrite(ctx);
  const { data } = await ctx.supabase.from('bb_connections').select('*, clients:bb_clients(name)').eq('org_id', ctx.orgId).order('created_at', { ascending: false });
  const rows = data ?? [];
  const cash = rows.filter((r) => ['checking', 'savings', 'money_market'].includes(r.account_type)).reduce((a, r) => a + Number(r.balance), 0);
  const credit = rows.filter((r) => ['credit_card', 'line_of_credit', 'loan'].includes(r.account_type)).reduce((a, r) => a + Number(r.balance), 0);
  return (
    <>
      <PageHead title="Smart Connect" sub="Every client bank, card and loan account in one register. Balances here are entered or updated by your team; live institution feeds need a data-aggregation partner." />
      <div className="grid gap-4 grid-cols-2 lg:grid-cols-4 mb-6"><Stat label="Accounts" value={rows.length} /><Stat label="Cash available" value={money(cash)} /><Stat label="Credit used" value={money(credit)} /><Stat label="Needs attention" value={rows.filter((r) => r.status !== 'connected').length} tone={rows.some((r) => r.status !== 'connected') ? 'warn' : 'good'} /></div>
      {w && (clients.length ? <ActionForm action={addConnection} className="card p-5 mb-6"><div className="grid gap-3 md:grid-cols-6"><div className="md:col-span-2"><ClientSelect clients={clients} required /></div><input name="institution" required placeholder="Institution" className="input" /><input name="account_name" required placeholder="Account name" className="input" /><select name="account_type" className="input">{['checking', 'savings', 'credit_card', 'line_of_credit', 'loan', 'money_market'].map((t) => <option key={t} value={t}>{t.replace('_', ' ')}</option>)}</select><input name="last4" maxLength={4} placeholder="Last 4" className="input" /><input name="balance" type="number" step="0.01" placeholder="Balance" className="input" /></div><div className="mt-3"><Submit>Add account</Submit></div></ActionForm> : <Empty title="Add a client first" body="Accounts belong to a client entity." />)}
      {rows.length === 0 ? <Empty title="No accounts yet" body="Register an account to start tracking balances and connection health." /> : (
        <Table head={['Account', 'Client', 'Type', 'Balance', 'Status', 'Synced', '']}>{rows.map((r) => (
          <tr key={r.id}><td className="td font-medium">{r.account_name}<div className="text-[12px] text-[#6b7f94] font-normal">{r.institution}{r.last4 ? ` ••${r.last4}` : ''}</div></td><td className="td">{(r.clients as { name: string } | null)?.name}</td><td className="td">{r.account_type.replace('_', ' ')}</td><td className="td tabular-nums">{money(r.balance)}</td><td className="td"><Pill s={r.status} /></td><td className="td">{dateFmt(r.last_synced_at)}</td>
            <td className="td text-right">{w && <div className="flex gap-2 justify-end"><RowAction action={updateConnection} label={r.status === 'connected' ? 'Flag' : 'Mark connected'}><input type="hidden" name="id" value={r.id} /><input type="hidden" name="status" value={r.status === 'connected' ? 'attention' : 'connected'} /></RowAction><RowAction action={deleteConnection} label="Remove" danger confirm="Remove this account?"><input type="hidden" name="id" value={r.id} /></RowAction></div>}</td></tr>))}</Table>)}
    </>
  );
}
