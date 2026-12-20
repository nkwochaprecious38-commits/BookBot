import Link from 'next/link';
import type { Metadata } from 'next';
import { SpaceHeroBlock, Statement, BlackBand, WhyWait, Rule } from '@/components/site/Sections';
import Mock from '@/components/site/Mock';
import { PRODUCTS } from '@/content/products';
export const metadata: Metadata = { title: 'Platform Overview', description: 'Every BookBot module: Smart Connect, Transaction Manager, Auto Bank Rec, Documents, Work, Password Manager and more.' };

export default function Overview() {
  return (
    <>
      <SpaceHeroBlock title="Bookkeeping, automated." kicker="All your bookkeeping tools and accounting data under one roof." body="Explore each module below and see how they work together." cta={false} align="left" />
      <section className="bg-white py-[70px]"><div className="wrap">
        <div className="text-center"><Rule /><h3 className="!text-[#222]">Meet your new best friends</h3></div>
        <div className="mt-12 grid gap-8 md:grid-cols-2 lg:grid-cols-3">
          {PRODUCTS.map((p) => (
            <Link key={p.slug} href={`/platform/${p.slug}`} className="group bg-white border border-[#dfe7ee] hover:shadow-card transition-shadow flex flex-col">
              <div className="bg-gradient-to-br from-[#0a7fa8] to-[#33b7cf] p-6 overflow-hidden"><div className="origin-top scale-[.92] group-hover:scale-100 transition-transform"><Mock spec={p.sections[0].type === 'imageText' ? p.sections[0].mock : (p.sections[0] as never)} className="max-h-[240px]" /></div></div>
              <div className="p-6 flex-1"><h5 className="font-display text-[1.6rem] text-[#222]">{p.name} {p.status && <span className="ml-1 align-middle text-[12px] bg-amber-brand text-black px-2 py-0.5 rounded-sm uppercase">{p.status}</span>}</h5><p className="copy mt-2 text-[18px]">{p.short}</p><span className="mt-4 inline-block font-bold text-teal">Learn more →</span></div>
            </Link>
          ))}
        </div>
      </div></section>
      <Statement bg="bg-slate-soft" h="Your firm, doing what it does best." sub="Automated bookkeeping that gives you the flexibility and time you need.">
        <ul className="copy mt-8 space-y-2 inline-block text-left list-disc pl-6"><li>Support options with room to add more if you need it.</li><li>Frictionless online signup.</li><li>Bring as few or as many clients onto the platform as you like.</li><li>Flexible plans that scale with your firm.</li></ul>
        <div className="mt-8"><Link href="/pricing" className="btn">See pricing</Link></div>
      </Statement>
      <BlackBand h="Allow us to blow your mind" sub="With all the ways BookBot will rock your accounting world." p="Enhanced autonomy: do it your way, we’ve got your back. Autonomous categorization where confidence is high; collaborative review where it is not." />
      <WhyWait />
    </>
  );
}
