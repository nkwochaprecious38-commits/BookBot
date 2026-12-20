import type { Metadata } from 'next';
import { SpaceHeroBlock, Rule } from '@/components/site/Sections';
import LeadForm from '@/components/site/LeadForm';
export const metadata: Metadata = { title: 'Find an Accounting Firm', description: 'Directory of accounting firms that run on BookBot.' };
export default function Partners() {
  return (<>
    <SpaceHeroBlock title="Find an accounting firm" kicker="Firms that run on BookBot" body="Looking for a firm that uses modern, automated bookkeeping? Our directory is opening soon." cta={false} align="left" />
    <section className="bg-white py-[70px]"><div className="wrap max-w-[1000px] grid gap-12 md:grid-cols-2"><div><Rule /><h2 className="!text-[2.2rem]">The directory is opening soon</h2><p className="copy mt-4">Firms using BookBot will be able to list their practice so businesses can find an accounting partner. Add your firm to the early list and we’ll be in touch when listings open.</p></div><div className="bg-slate-soft p-8"><LeadForm topic="directory-listing" cta="Join the early list" placeholder="Firm name, location and the services you offer." /></div></div></section>
  </>);
}
