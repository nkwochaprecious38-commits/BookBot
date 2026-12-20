import { getCtx } from '@/lib/org';
import { inviteMember, removeMember, changeRole, revokeInvite } from '@/app/actions/app';
import { ActionForm, Submit, RowAction } from '@/components/app/Forms';
import { PageHead, Table, Pill } from '@/components/app/Bits';
export const metadata = { title: 'Team' };
export default async function Team() {
  const ctx = await getCtx(); const admin = ctx.role === 'owner' || ctx.role === 'admin';
  const { data: members } = await ctx.supabase.from('bb_org_members').select('user_id,role,email,full_name,created_at').eq('org_id', ctx.orgId).order('created_at');
  const { data: invites } = admin ? await ctx.supabase.from('bb_org_invites').select('*').eq('org_id', ctx.orgId).eq('status', 'pending') : { data: [] };
  return (
    <>
      <PageHead title="Team" sub="Owners and admins manage people and billing. Members do the work. Viewers have read-only access." />
      {admin && <ActionForm action={inviteMember} className="card p-5 mb-6"><div className="flex flex-wrap gap-3"><input name="email" type="email" required placeholder="teammate@firm.com" className="input !w-72" /><select name="role" defaultValue="member" className="input !w-40" aria-label="Role"><option value="admin">Admin</option><option value="member">Member</option><option value="viewer">Viewer</option></select><Submit>Invite</Submit></div><p className="text-[12px] text-[#6b7f94] mt-2">Invitees join your firm automatically when they sign up with this exact email address.</p></ActionForm>}
      <Table head={['Name', 'Email', 'Role', '']}>{(members ?? []).map((m) => (
        <tr key={m.user_id}><td className="td font-medium">{m.full_name}{m.user_id === ctx.user.id && <span className="badge ml-2">You</span>}</td><td className="td">{m.email}</td>
          <td className="td">{admin && m.role !== 'owner' && m.user_id !== ctx.user.id ? <form action={async (fd) => { 'use server'; await changeRole(fd); }} className="flex gap-2"><input type="hidden" name="user_id" value={m.user_id} /><select name="role" defaultValue={m.role} className="input !w-32 !py-1" aria-label="Role">{['admin', 'member', 'viewer'].map((r) => <option key={r}>{r}</option>)}</select><button className="text-[12px] font-semibold px-2.5 py-1 rounded border border-[#cbd6e2]">Save</button></form> : <Pill s={m.role === 'owner' ? 'active' : 'draft'} />}{(!admin || m.role === 'owner' || m.user_id === ctx.user.id) && <span className="ml-2 text-[13px]">{m.role}</span>}</td>
          <td className="td text-right">{admin && m.role !== 'owner' && m.user_id !== ctx.user.id && <RowAction action={removeMember} label="Remove" danger confirm={`Remove ${m.full_name ?? m.email}?`}><input type="hidden" name="user_id" value={m.user_id} /></RowAction>}</td></tr>))}</Table>
      {(invites ?? []).length > 0 && <><h2 className="font-semibold text-[15px] mt-8 mb-3">Pending invites</h2><Table head={['Email', 'Role', '']}>{invites!.map((i) => <tr key={i.id}><td className="td">{i.email}</td><td className="td">{i.role}</td><td className="td text-right"><RowAction action={revokeInvite} label="Revoke" danger><input type="hidden" name="id" value={i.id} /></RowAction></td></tr>)}</Table></>}
    </>
  );
}
