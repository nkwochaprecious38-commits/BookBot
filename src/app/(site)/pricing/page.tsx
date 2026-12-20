import Link from 'next/link';
import type { Metadata } from 'next';
import { ChevronRight, Check } from 'lucide-react';
import { PLANS } from '@/lib/plans';
import { LightHero, Faq, Rule } from '@/components/site/Sections';
import Calculator from '@/components/site/Calculator';
export const metadata: Metadata = { title: 'Pricing', description: 'Simple per-license pricing for accounting firms. Starter $47, Growth $57, Scale $97 per license per month.' };

const INCLUDES = [
  ['Automation & Accuracy', ['AI-assisted transaction categorization', 'Rule-based automation at no AI cost', 'Automated bank reconciliation matching', 'Journal-entry schedules (Scale)', 'Ledger review with anomaly detection (Growth+)']],
  ['Visibility & Insights', ['Firm Insights dashboard', 'Transaction automation performance', 'Close Tracker (firm-wide or client-level)', 'Real-time operational visibility']],
  ['Security & Access Control', ['Per-firm data isolation (Row Level Security)', 'Encrypted Password Manager (Growth+)', 'Owner / admin / member / viewer roles', 'Private document storage']],
  ['Collaboration & Client Experience', ['Activity Hub for all communication', 'Task & project management', 'Recurring workflows', 'Organized document storage']],
  ['Scalability & Support', ['Scales from 10 clients to unlimited', 'Self-guided onboarding', 'Standard support + priority on higher plans', 'Designed for firms of any size']],
] as const;

const FAQ: Array<[string, string]> = [
  ['What is a license?', 'A license covers one client entity. Your plan sets how many client entities you can manage, and the price shown is per license per month.'],
  ['Do you offer month-to-month plans?', 'Yes. Plans are billed monthly through Stripe and you can cancel any time.'],
  ['What’s the difference between the plans?', 'Starter covers the core workflow. Growth adds Auto Bank Rec, Bot Review and the Password Manager with more clients and AI credits. Scale unlocks JE Automation, unlimited clients and the highest AI allowance.'],
  ['What is an AI action?', 'One transaction categorized by the AI model, or one AI explanation of a review flag. Rule-based work is free and unlimited.'],
  ['What types of support are available?', 'Every plan includes self-guided onboarding, the knowledge base and email support. Growth and Scale add priority handling.'],
  ['What payment methods do you accept?', 'Payments are processed by Stripe, which supports major credit and debit cards and other methods you enable on your Stripe account.'],
  ['What’s your cancellation policy?', 'Cancel any time; your plan stays active through the end of the paid period.'],
  ['Is there a free trial?', 'There is a free sandbox with 2 clients and 25 AI actions so you can try the workflow before you buy.'],
];

export default function Pricing() {
  return (
    <>
      <LightHero kicker="Pricing & Packaging" h="Simple pricing that works at any scale" sub="Transform your firm’s strategy with a platform designed to amplify your tech capabilities and streamline operations, all while keeping you at the helm." cta={<Link href="/signup" className="btn">Sign up now</Link>} />
      <section className="bg-slate-soft pt-[70px] pb-[80px]"><div className="wrap">
        <div className="text-center"><h2>Embrace the tech, offload the work</h2><p className="mt-3 text-[18px]">Simple, transparent pricing for hassle-free bookkeeping, so you always know what you pay.</p><a href="#calculator" className="mt-3 inline-block text-teal font-bold">Want to calculate your savings?</a></div>
        <div className="mt-16 grid gap-8 md:grid-cols-3 max-w-[1100px] mx-auto items-end">
          {PLANS.map((p) => (
            <div key={p.id} className="flex flex-col">
              <div className={`h-[44px] grid place-items-center font-display text-white text-[18px] ${p.badge ? 'bg-[#00a4bd]' : 'bg-transparent'}`}>{p.badge}</div>
              <div className="bg-white shadow-card px-8 py-10 text-center flex-1 flex flex-col">
                <h4 className="!text-[#222]">{p.name}</h4>
                <p className="font-display text-[3.4rem] leading-tight text-[#222] mt-3">${p.price}</p>
                <p className="text-[17px]">per license/mo</p>
                <p className="mt-3 text-[16px] text-[#516f90]">{p.tagline}</p>
                <ul className="mt-5 space-y-2 text-left text-[16px] flex-1">{p.highlights.map((h) => <li key={h} className="flex gap-2"><Check size={18} className="text-mint shrink-0 mt-1" />{h}</li>)}</ul>
                <Link href={`/app/billing?plan=${p.id}`} className="btn btn-mint mt-8 self-center">Start now</Link>
              </div>
            </div>
          ))}
        </div>
        <div className="mt-20 text-center"><div className="rule rule-teal !bg-teal" /><h3 className="!text-[#222] !font-light">All licenses include:</h3></div>
        <div className="mt-10 max-w-[900px] mx-auto grid gap-x-12 md:grid-cols-2">
          {INCLUDES.map(([t, items]) => (
            <details key={t} className="faq border-b border-[#cfd8e1] py-4"><summary className="flex justify-between items-center font-display text-[1.1rem] text-[#222]">{t}<ChevronRight size={18} className="chev text-[#7c8794]" /></summary><ul className="mt-3 space-y-1.5 text-[17px]">{items.map((i) => <li key={i} className="flex gap-2"><Check size={16} className="text-teal mt-1.5 shrink-0" />{i}</li>)}</ul></details>
          ))}
        </div>
      </div></section>
      <section className="bg-white py-[84px]"><div className="wrap">
        <h2 className="text-center">How much would you save?</h2>
        <h3 className="mt-14 mb-8 !text-[#222] !font-light">Savings Calculator</h3>
        <Calculator />
      </div></section>
      <section className="bg-slate-soft py-[84px] text-center"><div className="wrap max-w-[900px]"><Rule /><h2>Discover the BookBot difference</h2><p className="copy mt-4">You’re on the brink of changing how your firm works. This isn’t just software; it’s a gateway to effortless, modern bookkeeping management. And it’s built to grow and adapt as your firm does.</p><div className="mt-8"><Link href="/signup" className="btn">Get started</Link></div></div></section>
      <Faq items={FAQ} sub="You have questions, we have answers. At least most of the time." />
    </>
  );
}
