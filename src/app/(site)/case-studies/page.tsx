import Link from 'next/link';
import type { Metadata } from 'next';
import { SpaceHeroBlock, Rule, WhyWait } from '@/components/site/Sections';
import { PostArt } from '@/components/site/Art';
import { SCENARIOS } from '@/content/pages';
export const metadata: Metadata = { title: 'Case Studies' };
export default function Cases() {
  return (<>
    <SpaceHeroBlock title="Case studies" kicker="What firms like yours can expect" body="BookBot is new, so these are illustrative scenarios built from typical firm workflows, not customer testimonials. Real customer stories will appear here as they happen." cta align="left" />
    <section className="bg-white py-[70px]"><div className="wrap"><div className="text-center"><Rule /><h2>Scenarios modelled on firms like yours</h2></div>
      <div className="mt-12 grid gap-8 md:grid-cols-2">{SCENARIOS.map((s) => (
        <Link key={s.slug} href={`/case-studies/${s.slug}`} className="group grid sm:grid-cols-[220px_1fr] border border-[#dfe7ee] hover:shadow-card transition-shadow bg-white">
          <div className="min-h-[160px]"><PostArt seed={s.art} /></div>
          <div className="p-6"><p className="font-display uppercase text-[13px] text-teal tracking-wider">{s.firm}</p><h3 className="!normal-case !text-[1.45rem] !text-[#222] mt-1">{s.title}</h3><p className="mt-3 font-display text-[2rem] text-teal leading-none">{s.stat}<span className="block text-[14px] font-body text-[#516f90] mt-1">{s.statLabel}</span></p></div>
        </Link>))}</div></div></section>
    <WhyWait h="Create your own success story" p="Start with a free sandbox and see what automation does to your own close." />
  </>);
}
