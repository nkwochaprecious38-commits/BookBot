import { notFound } from 'next/navigation';
import { getCtx } from '@/lib/org';
import { adminActivate } from '@/app/actions/admin';
import { ActionForm, Submit } from '@/components/app/Forms';
import { PageHead } from '@/components/app/Bits';
import { PLANS } from '@/lib/plans';
export const metadata = { title: 'Admin' };
export default async function Admin() {
  const ctx = await getCtx(); if (!ctx.isSiteAdmin) notFound();
  return (
    <>
      <PageHead title="Admin: activate a subscription" sub="Trusted manual process for when a Stripe confirmation did not arrive. Requires SUPABASE_SERVICE_ROLE_KEY. Verify the payment in your Stripe dashboard first." />
      <ActionForm action={adminActivate} className="card p-5 max-w-xl"><div className="grid gap-3"><input name="email" type="email" required placeholder="Account email of any firm member" className="input" /><select name="plan" className="input" aria-label="Plan">{PLANS.map((p) => <option key={p.id} value={p.id}>{p.name} (${p.price})</option>)}<option value="none">Deactivate (sandbox)</option></select></div><div className="mt-3"><Submit>Apply</Submit></div></ActionForm>
    </>
  );
}
