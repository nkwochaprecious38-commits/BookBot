import { getCtx, canUse, canWrite } from '@/lib/org';
import { listClients } from '@/lib/data';
import { addCredential, deleteCredential, revealCredential } from '@/app/actions/app';
import { ActionForm, Submit, RowAction } from '@/components/app/Forms';
import Reveal from '@/components/app/Reveal';
import { PageHead, Table, Empty, Locked, ClientSelect } from '@/components/app/Bits';
export const metadata = { title: 'Password Manager' };
export default async function Passwords() {
  const ctx = await getCtx(); if (!canUse(ctx, 'passwords')) return <Locked name="Password Manager" plan="Growth" />;
  if (ctx.role === 'viewer') return <><PageHead title="Password Manager" /><Empty title="Viewers cannot access the vault" body="Ask an admin to upgrade your role to member." /></>;
  const clients = await listClients(ctx); const w = canWrite(ctx);
  const { data } = await ctx.supabase.from('bb_credentials').select('id,label,url,username,notes,clients:bb_clients(name)').eq('org_id', ctx.orgId).order('label');
  return (
    <>
      <PageHead title="Password Manager" sub="Secrets are encrypted on the server with AES-256-GCM before they reach the database and are decrypted only when you click Reveal." />
      {w && <ActionForm action={addCredential} className="card p-5 mb-6"><div className="grid gap-3 md:grid-cols-3"><input name="label" required placeholder="Label (e.g. IRS e-Services)" className="input" /><ClientSelect clients={clients} allowNone /><input name="url" placeholder="URL" className="input" /><input name="username" placeholder="Username" className="input" autoComplete="off" /><input name="secret" type="password" required placeholder="Password / secret" className="input" autoComplete="new-password" /><input name="notes" placeholder="Notes" className="input" /></div><div className="mt-3"><Submit>Save to vault</Submit></div></ActionForm>}
      {(data ?? []).length === 0 ? <Empty title="Your vault is empty" body="Add client logins here instead of spreadsheets or sticky notes." /> : (
        <Table head={['Label', 'Client', 'Username', 'Secret', '']}>{data!.map((c) => (
          <tr key={c.id}><td className="td font-medium">{c.label}{c.url && <div className="text-[12px] text-[#6b7f94] font-normal truncate max-w-[220px]">{c.url}</div>}</td><td className="td">{(c.clients as unknown as { name: string } | null)?.name ?? '—'}</td><td className="td">{c.username ?? '—'}</td><td className="td"><Reveal id={c.id} action={revealCredential} /></td><td className="td text-right">{w && <RowAction action={deleteCredential} label="Delete" danger confirm="Delete this entry?"><input type="hidden" name="id" value={c.id} /></RowAction>}</td></tr>))}</Table>)}
    </>
  );
}
