import type { Metadata } from 'next';
import { SpaceHeroBlock, Statement, WhyWait, Rule } from '@/components/site/Sections';
export const metadata: Metadata = { title: 'About', description: 'Why BookBot exists: to expand human potential in accounting by automating the repetitive work.' };
const VALUES = [['Go hard', 'We hold ourselves to the standard our customers’ clients expect: precise, timely and complete.'], ['Improve continuously', 'Every release should make the next close faster. We ship small, measure and iterate.'], ['Care', 'Accountants carry a lot of trust. We build as if every ledger belonged to someone we know.']];
export default function About() {
  return (
    <>
      <SpaceHeroBlock title="Let’s do this!" kicker="Hi. We’re BookBot." cta={false} align="left" />
      <Statement h="We exist to expand human potential" sub="BookBot was built for the people who keep other people’s businesses running." p="Bookkeeping’s biggest problem has always been tedious, manual, repetitive data entry combined with too little meaningful visibility into the numbers. We believe software should absorb the repetition so accounting professionals can spend their time on analysis, advice and relationships." />
      <section className="bg-slate-soft py-[84px]"><div className="wrap max-w-[1000px] text-center"><h5 className="font-display uppercase text-teal tracking-wider">the</h5><h2>BookBot Manifesto</h2>
        <div className="mt-10 grid gap-8 md:grid-cols-3 text-left">{[['Rules before AI', 'Use deterministic logic wherever it is correct, and reserve AI for the genuinely ambiguous.'], ['Confidence over certainty', 'Show how sure the system is, and let people decide where it is not.'], ['The firm stays in charge', 'Automation proposes. Your team approves. Every decision leaves a trail.']].map(([h, p]) => <div key={h}><h4 className="!text-[#222]">{h}</h4><p className="copy mt-2">{p}</p></div>)}</div></div></section>
      <section className="bg-white py-[84px]"><div className="wrap max-w-[1000px] text-center"><Rule /><h2>Our vision</h2><h3 className="mt-3 !text-[#222]">For us, it’s simple.</h3><h4 className="mt-3 !text-[#222] !font-light">We aim to make accounting professionals exponentially more valuable to their clients through efficiency, precision, innovation and insight.</h4></div></section>
      <section className="bg-slate-soft py-[84px]"><div className="wrap max-w-[1100px]"><div className="text-center"><Rule /><h2>Our team and culture</h2><h4 className="mt-3 !text-[#222]">We lean hard into our values because our culture is our product.</h4></div>
        <div className="mt-12 grid gap-8 md:grid-cols-3">{VALUES.map(([h, p]) => <div key={h} className="bg-white p-8 shadow-card border-t-4 border-teal"><h3 className="!text-[#222]">{h}</h3><p className="copy mt-3">{p}</p></div>)}</div></div></section>
      <section className="bg-white py-[84px]"><div className="wrap max-w-[900px] text-center"><Rule /><h2>Leadership</h2><p className="copy mt-4">We’re a young company and we’d rather show our work than a roster. Leadership profiles and investor information will appear here as they’re announced.</p></div></section>
      <WhyWait h="Join us" p="Whether you’re a firm looking for capacity or a future teammate, we’d love to hear from you." />
    </>
  );
}
