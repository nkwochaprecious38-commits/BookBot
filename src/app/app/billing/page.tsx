import { Check } from 'lucide-react';
import { getCtx, aiCreditsUsed } from '@/lib/org';
import { count } from '@/lib/data';
import { PLANS, paymentLink } from '@/lib/plans';
import { PageHead, Pill } from '@/components/app/Bits';
import { dateFmt } from '@/lib/format';
import Link from 'next/link';
export const metadata = { title: 'Billing' };
export default async function Billing({ searchParams }: { searchParams: Promise<{ plan?: string; paid?: string }> }) {
  const ctx = await getCtx(); const sp = await searchParams;
  const admin = ctx.role === 'owner' || ctx.role === 'admin';
  const [clients, used] = await Promise.all([count(ctx, 'clients', (q) => q.neq('status', 'archived')), aiCreditsUsed(ctx)]);
  const cur = ctx.sub.status === 'active' ? ctx.sub.plan : 'none';
  const bar = (v: number, max: number) => <div className="h-2 rounded bg-[#e3eaf1] mt-2"><div className={`h-2 rounded ${v / max > 0.9 ? 'bg-[#b42318]' : 'bg-[#00a4bd]'}`} style={{ width: `${Math.min(100, (v / max) * 100)}%` }} /></div>;
  return (
    <>
      <PageHead title="Billing & subscription" sub="Plans are paid through Stripe. Your plan activates only when Stripe confirms the payment to our server, not when you return to this page." />
      {sp.paid && <div role="status" className="mb-6 rounded-md border border-[#bfe8d5] bg-[#e3f6ee] text-[#0b7a52] p-4 text-[14px]">{ctx.limits.active ? 'Payment confirmed. Your plan is active.' : 'Thanks! We’re waiting for Stripe’s confirmation. Your plan will activate within a minute; refresh this page shortly. If it doesn’t, contact support with your account email.'}</div>}
      <div className="grid gap-4 md:grid-cols-3 mb-8">
        <div className="card p-5"><p className="text-[12px] text-[#516f90]">Current plan</p><p className="text-[24px] font-semibold text-[#101d3d]">{ctx.limits.name}</p><p className="mt-1"><Pill s={ctx.sub.status === 'active' ? 'active' : ctx.sub.status === 'past_due' ? 'past_due' : 'draft'} /></p>{ctx.sub.current_period_end && <p className="text-[12px] text-[#6b7f94] mt-2">Renews / ends {dateFmt(ctx.sub.current_period_end)}</p>}</div>
        <div className="card p-5"><p className="text-[12px] text-[#516f90]">Client entities</p><p className="text-[24px] font-semibold text-[#101d3d]">{clients} <span className="text-[14px] font-normal text-[#6b7f94]">/ {Number.isFinite(ctx.limits.maxClients) ? ctx.limits.maxClients : 'unlimited'}</span></p>{Number.isFinite(ctx.limits.maxClients) && bar(clients, ctx.limits.maxClients)}</div>
        <div className="card p-5"><p className="text-[12px] text-[#516f90]">AI actions this month</p><p className="text-[24px] font-semibold text-[#101d3d]">{used.toLocaleString()} <span className="text-[14px] font-normal text-[#6b7f94]">/ {ctx.limits.aiCredits.toLocaleString()}</span></p>{bar(used, ctx.limits.aiCredits)}</div>
      </div>
      <h2 className="font-semibold text-[16px] mb-3">Plans</h2>
      <div className="grid gap-5 md:grid-cols-3">{PLANS.map((p) => { const here = cur === p.id; const link = paymentLink(p, ctx.orgId, ctx.user.email); return (
        <div key={p.id} className={`card p-6 flex flex-col ${sp.plan === p.id ? 'ring-2 ring-[#00a4bd]' : ''}`}>
          <div className="flex items-center justify-between"><h3 className="text-[18px] font-semibold text-[#101d3d]">{p.name}</h3>{p.badge && <span className="badge !bg-[#d6f1f6] !text-[#0a6a7d]">{p.badge}</span>}</div>
          <p className="mt-2 text-[32px] font-semibold text-[#101d3d]">${p.price}<span className="text-[14px] font-normal text-[#6b7f94]"> / license / mo</span></p>
          <ul className="mt-4 space-y-2 text-[13px] flex-1">{p.highlights.map((h) => <li key={h} className="flex gap-2"><Check size={15} className="text-[#01bda5] shrink-0 mt-0.5" />{h}</li>)}</ul>
          {here ? <span className="mt-5 text-center text-[13px] font-semibold text-[#0b7a52] bg-[#e3f6ee] rounded py-2">Your current plan</span>
            : !admin ? <span className="mt-5 text-[12px] text-[#6b7f94]">Ask an owner or admin to change the plan.</span>
            : link === '#' ? <span className="mt-5 text-[12px] text-[#b42318]">Checkout link not configured (NEXT_PUBLIC_STRIPE_LINK_{p.id.toUpperCase()}).</span>
            : <a href={link} className="abtn mt-5 justify-center">{cur === 'none' ? 'Subscribe' : 'Switch to'} {p.name}</a>}
        </div>); })}</div>
      <p className="text-[12px] text-[#6b7f94] mt-6">Questions about a charge? <Link href="/contact" className="underline">Contact us</Link>. To cancel, manage your subscription from your Stripe receipt email or contact support.</p>
    </>
  );
}
