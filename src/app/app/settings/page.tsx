import { getCtx } from '@/lib/org';
import { updateOrg, updateProfile, changePassword } from '@/app/actions/app';
import { ActionForm, Submit } from '@/components/app/Forms';
import { PageHead } from '@/components/app/Bits';
export const metadata = { title: 'Settings' };
export default async function Settings() {
  const ctx = await getCtx(); const admin = ctx.role === 'owner' || ctx.role === 'admin';
  return (
    <>
      <PageHead title="Settings" />
      <div className="grid gap-6 max-w-2xl">
        <ActionForm action={updateProfile} reset={false} className="card p-5"><h2 className="font-semibold mb-3">Your profile</h2><label className="block text-[13px] text-[#516f90]">Full name<input name="full_name" defaultValue={ctx.fullName} required className="input mt-1" /></label><p className="text-[13px] text-[#516f90] mt-3">Email: <b>{ctx.user.email}</b></p><div className="mt-4"><Submit>Save profile</Submit></div></ActionForm>
        <ActionForm action={updateOrg} reset={false} className="card p-5"><h2 className="font-semibold mb-3">Firm</h2><label className="block text-[13px] text-[#516f90]">Firm name<input name="name" defaultValue={ctx.orgName} required disabled={!admin} className="input mt-1" /></label>{admin ? <div className="mt-4"><Submit>Save firm</Submit></div> : <p className="text-[12px] text-[#6b7f94] mt-2">Only owners and admins can rename the firm.</p>}</ActionForm>
        <ActionForm action={changePassword} className="card p-5"><h2 className="font-semibold mb-3">Change password</h2><input name="password" type="password" minLength={8} required placeholder="New password (8+ characters)" autoComplete="new-password" className="input" /><div className="mt-4"><Submit>Update password</Submit></div></ActionForm>
      </div>
    </>
  );
}
