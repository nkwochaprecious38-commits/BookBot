import { notFound } from 'next/navigation';
import Link from 'next/link';
import type { Metadata } from 'next';
import { SCENARIOS } from '@/content/pages';
import { SpaceHeroBlock, WhyWait } from '@/components/site/Sections';
export const dynamicParams = false;
export const generateStaticParams = () => SCENARIOS.map((s) => ({ slug: s.slug }));
export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> { const slug = (await params).slug; const s = SCENARIOS.find((x) => x.slug === slug); return s ? { title: s.title } : {}; }
export default async function Scenario({ params }: { params: Promise<{ slug: string }> }) {
  const slug = (await params).slug; const s = SCENARIOS.find((x) => x.slug === slug); if (!s) notFound();
  return (<>
    <SpaceHeroBlock title={s.title} kicker={s.firm} body={s.summary} cta={false} align="left" />
    <section className="bg-white py-[70px]"><div className="wrap max-w-[860px]">
      <p className="text-[15px] bg-slate-soft p-4 border-l-4 border-amber-brand font-ui">Illustrative scenario. This describes a fictional firm and modelled outcomes; it is not a customer testimonial.</p>
      <p className="mt-8 font-display text-[4rem] text-teal leading-none">{s.stat}<span className="block text-[18px] font-body text-[#516f90] mt-2">{s.statLabel}</span></p>
      {s.body.map((p, i) => <p key={i} className="copy mt-5">{p}</p>)}
      <Link href="/case-studies" className="mt-8 inline-block text-teal font-bold">← All case studies</Link></div></section>
    <WhyWait />
  </>);
}
