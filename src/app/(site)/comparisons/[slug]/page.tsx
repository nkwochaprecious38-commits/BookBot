import { notFound } from 'next/navigation';
import Link from 'next/link';
import type { Metadata } from 'next';
import { COMPETITORS, COMPARE_CATEGORIES } from '@/content/pages';
import { SpaceHeroBlock, WhyWait } from '@/components/site/Sections';
import { Check } from 'lucide-react';
export const dynamicParams = false;
export const generateStaticParams = () => COMPETITORS.map((c) => ({ slug: c.slug }));
export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> { const slug = (await params).slug; const c = COMPETITORS.find((x) => x.slug === slug); return c ? { title: `BookBot vs ${c.name}` } : {}; }
export default async function Compare({ params }: { params: Promise<{ slug: string }> }) {
  const slug = (await params).slug; const c = COMPETITORS.find((x) => x.slug === slug); if (!c) notFound();
  const cat = COMPARE_CATEGORIES[c.cat];
  return (<>
    <SpaceHeroBlock title={`BookBot vs ${c.name}`} kicker={`How BookBot compares with a typical ${cat.label}`} cta align="left" />
    <section className="bg-white py-[70px]"><div className="wrap max-w-[1000px]">
      <p className="text-[15px] bg-slate-soft p-4 border-l-4 border-teal font-ui">This is a category-level comparison. {c.name} is generally described as a {cat.label}; specific features, pricing and terms change, so please verify details with {c.name} directly before deciding.</p>
      <div className="mt-10 grid gap-8 md:grid-cols-2">
        <div className="border border-[#d5dde5] p-8"><h3 className="!text-[#222]">Typical {cat.label}</h3><p className="copy mt-3"><b>Strength:</b> {cat.strengths}</p><ul className="copy mt-3 space-y-2">{cat.gaps.map((g) => <li key={g} className="flex gap-2"><span className="text-[#b42318]">•</span>{g}</li>)}</ul></div>
        <div className="border-2 border-teal p-8 shadow-card"><h3 className="!text-[#222]">BookBot</h3><p className="copy mt-3">{cat.us}</p><ul className="copy mt-3 space-y-2">{['Rules + AI categorization with confidence scores', 'Exact-cent bank reconciliation', 'Explainable ledger review', 'Firm-wide close tracker', 'Per-firm data isolation and an encrypted credential vault'].map((g) => <li key={g} className="flex gap-2"><Check className="text-mint shrink-0 mt-1" size={18} />{g}</li>)}</ul></div>
      </div>
      <p className="mt-10 text-center"><Link href="/comparisons" className="text-teal font-bold">← All comparisons</Link></p></div></section>
    <WhyWait h="See it for yourself" />
  </>);
}
