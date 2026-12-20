import { getCtx, canUse, canWrite } from '@/lib/org';
import { listClients } from '@/lib/data';
import { addClient, setClientStatus, deleteClient } from '@/app/actions/app';
import { ActionForm, Submit, RowAction } from '@/components/app/Forms';
import { PageHead, Pill, Table, Empty } from '@/components/app/Bits';
import { dateFmt } from '@/lib/format';
export const metadata = { title: 'Clients' };
export default async function Clients() {
  const ctx = await getCtx(); const clients = await listClients(ctx, true); const w = canWrite(ctx) && canUse(ctx, 'clients');
  const active = clients.filter((c) => c.status !== 'archived').length;
  return (
    <>
      <PageHead title="Client & User Management" sub={`${active} of ${Number.isFinite(ctx.limits.maxClients) ? ctx.limits.maxClients : '∞'} client entities used on the ${ctx.limits.name} plan.`} />
      {w && <ActionForm action={addClient} className="card p-5 mb-6"><div className="grid gap-3 md:grid-cols-5"><input name="name" required placeholder="Client name" className="input md:col-span-2" /><input name="contact_email" type="email" placeholder="Contact email" className="input" /><input name="industry" placeholder="Industry" className="input" /><select name="entity_type" className="input" defaultValue=""><option value="">Entity type</option>{['Sole prop', 'LLC', 'S-Corp', 'C-Corp', 'Partnership', 'Nonprofit'].map((e) => <option key={e}>{e}</option>)}</select></div><div className="mt-3"><Submit>Add client</Submit></div></ActionForm>}
      {clients.length === 0 ? <Empty title="No clients yet" body="Add your first client entity to start connecting accounts and importing transactions." /> : (
        <Table head={['Client', 'Industry', 'Entity', 'Status', 'Added', '']}>{clients.map((c) => (
          <tr key={c.id}><td className="td font-medium">{c.name}<div className="text-[12px] text-[#6b7f94] font-normal">{c.contact_email}</div></td><td className="td">{c.industry ?? '—'}</td><td className="td">{c.entity_type ?? '—'}</td><td className="td"><Pill s={c.status} /></td><td className="td">{dateFmt(c.created_at)}</td>
            <td className="td text-right whitespace-nowrap">{w && <div className="flex gap-2 justify-end"><RowAction action={setClientStatus} label={c.status === 'active' ? 'Pause' : 'Activate'}><input type="hidden" name="id" value={c.id} /><input type="hidden" name="status" value={c.status === 'active' ? 'paused' : 'active'} /></RowAction><RowAction action={deleteClient} label="Delete" danger confirm={`Delete ${c.name} and all of its data?`}><input type="hidden" name="id" value={c.id} /></RowAction></div>}</td></tr>))}</Table>)}
    </>
  );
}
