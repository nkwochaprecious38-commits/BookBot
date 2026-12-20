import type { Metadata } from 'next';
import { SpaceHeroBlock, Rule } from '@/components/site/Sections';
import LeadForm from '@/components/site/LeadForm';
export const metadata: Metadata = { title: 'Strategic Partners' };
const INT = [['CSV import / export', 'Live'], ['Stripe billing', 'Live'], ['Google Gemini AI', 'Live'], ['Supabase auth & storage', 'Live'], ['Bank data aggregation feeds', 'Roadmap'], ['General-ledger write-back (QuickBooks, Xero)', 'Roadmap'], ['Client portal', 'Roadmap']];
export default function Strategic() {
  return (<>
    <SpaceHeroBlock title="Strategic partners" kicker="Integrations and ecosystem" body="BookBot is built to connect. Here’s what’s live today and what’s on the way." cta={false} align="left" />
    <section className="bg-white py-[70px]"><div className="wrap max-w-[1000px]"><div className="text-center"><Rule /><h2>Integrations</h2></div>
      <div className="mt-10 divide-y divide-[#d5dde5] border-y border-[#d5dde5]">{INT.map(([n, s]) => <div key={n} className="flex items-center justify-between py-4"><span className="font-display text-[1.3rem] text-[#222]">{n}</span><span className={`font-ui text-[12px] font-semibold px-3 py-1 rounded-full ${s === 'Live' ? 'bg-[#e3f6ee] text-[#0b7a52]' : 'bg-[#fff3d6] text-[#9a6200]'}`}>{s}</span></div>)}</div>
      <div className="mt-16 grid gap-12 md:grid-cols-2"><div><h2 className="!text-[2.2rem]">Become a partner</h2><p className="copy mt-4">Build a data provider, a tax tool or a service that complements automated bookkeeping? Tell us about it.</p></div><div className="bg-slate-soft p-8"><LeadForm topic="partnership" cta="Start the conversation" /></div></div></div></section>
  </>);
}
