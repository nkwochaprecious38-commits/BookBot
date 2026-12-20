import Link from 'next/link';
import type { Metadata } from 'next';
import { SpaceHeroBlock, Rule, WhyWait } from '@/components/site/Sections';
import { COMPETITORS } from '@/content/pages';
export const metadata: Metadata = { title: 'Comparisons', description: 'See how BookBot compares with other bookkeeping approaches and tools.' };
export default function Comparisons() {
  return (<>
    <SpaceHeroBlock title="How does BookBot compare?" kicker="Selecting the right solution is not a decision you make lightly." body="Use these category-level comparisons to see where BookBot fits, then book time with us to talk through your firm." cta align="left" />
    <section className="bg-white py-[70px]"><div className="wrap max-w-[1100px]"><div className="text-center"><Rule /><h2>Comparison library</h2></div>
      <div className="mt-12 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">{COMPETITORS.map((c) => <Link key={c.slug} href={`/comparisons/${c.slug}`} className="border border-[#d5dde5] px-6 py-5 font-display text-[1.25rem] text-[#222] hover:border-teal hover:text-teal hover:shadow-card transition">BookBot vs {c.name} →</Link>)}</div></div></section>
    <section className="bg-slate-soft py-[70px] text-center"><div className="wrap max-w-[900px]"><h2>Designed to make your life much easier</h2><h4 className="mt-3 !text-[#222] !font-light">We pride ourselves on providing an efficient, reliable solution. We believe that’s what separates great products from good ones.</h4></div></section>
    <WhyWait />
  </>);
}
