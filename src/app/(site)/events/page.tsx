import type { Metadata } from 'next';
import { TitleBar } from '@/components/site/PageBits';
import LeadForm from '@/components/site/LeadForm';
export const metadata: Metadata = { title: 'Events & Webinars' };
export default function Events() {
  return (<><TitleBar kicker="Events & webinars" h="Learn live with the BookBot team" sub="Product walkthroughs, close-process clinics and Q&A sessions." />
    <section className="py-16"><div className="wrap max-w-[1000px] grid gap-12 md:grid-cols-2">
      <div><h2>No sessions scheduled yet</h2><p className="copy mt-4">We’re planning our first sessions. Planned topics:</p><ul className="copy mt-3 list-disc pl-6 space-y-1"><li>Getting your first ten clients live in a week</li><li>Rules vs. AI: tuning your auto-post threshold</li><li>A faster close with the Close Tracker</li><li>Reconciling at scale</li></ul></div>
      <div className="bg-slate-soft p-8"><h4 className="!text-[#222] mb-4">Get notified</h4><LeadForm topic="events" cta="Notify me" placeholder="Which topics interest you most?" /></div>
    </div></section></>);
}
