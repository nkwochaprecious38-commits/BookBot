import type { Metadata } from 'next';
import { TitleBar, Cta } from '@/components/site/PageBits';
import LeadForm from '@/components/site/LeadForm';
export const metadata: Metadata = { title: 'Careers' };
export default function Careers() {
  return (<>
    <TitleBar kicker="Careers" h="Build the future of bookkeeping with us" sub="Go hard. Continuously improve. Care." />
    <section className="py-16"><div className="wrap max-w-[1000px] grid gap-12 md:grid-cols-2">
      <div><h2>No open roles right now</h2><p className="copy mt-4">We’re not actively hiring at the moment, but we’re always glad to meet people who care about accounting, automation and craftsmanship. Tell us what you’d like to work on.</p>
        <h3 className="mt-8 !text-[#222]">How we work</h3><ul className="copy mt-3 list-disc pl-6 space-y-1"><li>Remote-first, outcome-driven</li><li>Small teams that ship weekly</li><li>Customers in the room, not just in the roadmap</li></ul></div>
      <div className="bg-slate-soft p-8"><LeadForm topic="careers" cta="Send intro" placeholder="Tell us about yourself and what you’d like to build." /></div>
    </div></section>
    <Cta h="Not looking for a job?" p="See what we’ve built for accounting firms." href="/platform" label="Explore the platform" />
  </>);
}
