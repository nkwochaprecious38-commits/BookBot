import Link from 'next/link';
import { ChevronDown, Lock, Banknote, Zap, Users, CheckCircle2, Wrench } from 'lucide-react';
import { DeskScene, DarkBand, SpaceHero, Wave, Splash, PostArt } from './Art';
import Mock, { type MockSpec } from './Mock';
import { POSTS } from '@/content/blog';
import type { Product, Section } from '@/content/products';

export const Rule = ({ teal }: { teal?: boolean }) => <div className={`rule ${teal ? 'rule-teal' : ''}`} />;

export function HomeHero() {
  return (
    <section className="relative">
      <div className="relative h-[560px] md:h-[660px] overflow-hidden bg-[#0b4f6e]">
        <DeskScene className="absolute inset-0 h-full w-full" />
        <div className="relative z-10 flex h-full flex-col items-center justify-center px-5 text-center text-white pt-10">
          <h1 className="max-w-[1300px] reveal">AI Accounting, Built for Accounting Firms</h1>
          <h4 className="mt-3 max-w-[1380px] reveal [animation-delay:.15s]">Save time. Move faster. And say goodbye to capacity problems. It’s time to experience the only AI bookkeeping platform purpose-built for accounting firms.</h4>
          <div className="mt-8 flex flex-wrap justify-center gap-4 reveal [animation-delay:.3s]"><Link href="/signup" className="btn">Sign Up Now</Link><Link href="/contact" className="btn btn-ghost">Meet with our team</Link></div>
        </div>
      </div>
      <div className="relative z-20 mx-auto -mt-[100px] md:-mt-[100px] max-w-[1200px] bg-white px-6 md:px-12 py-10 grid gap-6 md:grid-cols-[minmax(0,1fr)_1.4fr] items-center">
        <h2 className="md:text-right text-[clamp(2.2rem,4.4vw,3.4rem)] !leading-[1.05]">One bookkeeping solution to rule them all</h2>
        <div>
          <h4 className="text-[#222]">BookBot gives accounting firms one place to connect accounts, categorize transactions, reconcile statements, review ledgers and close the month.</h4>
          <p className="copy mt-3">We’re all about creating capacity through AI: automating what used to eat up hours, and keeping people in charge where judgment matters. With real capacity your firm can scale faster, serve clients better, expand its offerings, or simply focus on the work you love.</p>
        </div>
      </div>
    </section>
  );
}

const ICONS = [
  { I: Lock, h: 'Secure & Consistent', p: 'Row-level data isolation, encrypted credential storage and role-based access keep every client’s books safely managed.' },
  { I: Banknote, h: 'A Whole New Level of ROI', p: 'Realize real savings and scalability with automation instead of manual data entry. Your cost per client falls as your firm grows.' },
  { I: Zap, h: 'Frictionless Online Signup', p: 'No one likes jumping through hoops. Create your workspace online and start importing transactions the same day.' },
  { I: Users, h: 'Unmatched Support', p: 'Self-guided onboarding, a searchable knowledge base and plan-based support levels that match your commitment to the platform.' },
  { I: CheckCircle2, h: 'Proven Process', p: 'A clear path from first client to first close: connect, categorize, reconcile, review and report, with every step tracked.' },
  { I: Wrench, h: 'Purpose-built for Firms', p: 'Every screen is designed to be accounting-firm friendly: multi-client by default, role-aware and built around the close calendar.' },
];
export function IconGrid() {
  return (
    <section className="wrap pt-16 pb-20 grid gap-x-10 gap-y-14 md:grid-cols-3">
      {ICONS.map(({ I, h, p }) => (
        <div key={h} className="text-center">
          <I className="mx-auto text-teal" size={44} strokeWidth={2} fill={['Lock','Zap','Users'].includes(I.displayName ?? '') ? 'currentColor' : 'none'} />
          <h4 className="mt-3 !text-[#222] !text-[1.7rem]">{h}</h4>
          <p className="copy mt-1 max-w-[440px] mx-auto">{p}</p>
        </div>
      ))}
    </section>
  );
}

export const Statement = ({ h, sub, p, bg = 'bg-white', children }: { h: string; sub?: string; p?: string; bg?: string; children?: React.ReactNode }) => (
  <section className={`${bg} py-[84px]`}>
    <div className="wrap text-center max-w-[1100px]"><Rule /><h2>{h}</h2>{sub && <h4 className="mt-3 text-[#222]">{sub}</h4>}{p && <p className="copy mt-3">{p}</p>}{children}</div>
  </section>
);

export function PhotoBand() {
  return (
    <section className="relative min-h-[420px] md:min-h-[480px] overflow-hidden bg-black">
      <DarkBand className="absolute inset-0 h-full w-full" />
      <div className="absolute inset-0 bg-gradient-to-l from-black/60 to-transparent" />
      <div className="relative wrap min-h-[420px] md:min-h-[480px] flex items-center justify-end">
        <div className="max-w-[900px] text-white md:text-right py-16">
          <h2 className="!text-white">Tired of paying for methods that don’t get results?</h2>
          <h4 className="mt-4">BookBot gets you those results. Make more money. Save time. Enjoy more of what makes you happy.</h4>
        </div>
      </div>
    </section>
  );
}

export function ImageText({ h, p, side = 'left', color = '#98a1b0', children }: { h: string; p: string[]; side?: 'left' | 'right'; color?: string; children: React.ReactNode }) {
  const img = <div className={`offset-img ${side === 'right' ? 'right' : ''} px-5 md:px-0 mx-4`} style={{ ['--b' as string]: color }}>{children}</div>;
  const txt = <div className="max-w-[560px]"><h2 className="!text-[clamp(2rem,3.5vw,3.1rem)]">{h}</h2>{p.map((t, i) => <p key={i} className="copy mt-4">{t}</p>)}</div>;
  return (
    <section className="py-[56px] md:py-[70px] overflow-hidden">
      <div className="wrap grid items-center gap-16 md:grid-cols-2 max-w-[1300px]">
        {side === 'left' ? <>{img}{txt}</> : <>{txt}{img}</>}
      </div>
    </section>
  );
}

export function TeamArt() {
  const cols = ['#c9754f', '#e0b49a', '#4d6b8a', '#a8503f', '#d9c0a8', '#3f4e5e'];
  return (
    <svg viewBox="0 0 570 320" className="w-full h-full block bg-[#6c7683]" aria-hidden>
      <rect width="570" height="320" fill="#7b8592" /><rect y="230" width="570" height="90" fill="#cfd5db" />
      <ellipse cx="290" cy="262" rx="230" ry="38" fill="#f3f5f7" />
      {cols.map((c, i) => <g key={i} transform={`translate(${50 + i * 86} ${i % 2 ? 118 : 96})`}><circle cx="0" cy="0" r="27" fill="#e7bfa3" /><path d="M-27 -6 q27 -42 54 0 q-8 -26 -27 -26 t-27 26z" fill={['#3a2a22', '#8a5a3c', '#1f1a17', '#c8a36a', '#5b3a2a', '#2d2724'][i]} /><rect x="-34" y="26" width="68" height="95" rx="24" fill={c} /></g>)}
      <rect x="215" y="225" width="150" height="36" rx="4" fill="#d83a3a" /><rect x="120" y="248" width="80" height="14" rx="3" fill="#333" opacity=".7" /><rect x="380" y="246" width="90" height="14" rx="3" fill="#333" opacity=".7" />
    </svg>
  );
}
export function LoginArt() {
  return (
    <div className="aspect-[16/10] w-full bg-gradient-to-br from-[#33b7cf] to-[#0a7fa8] grid place-items-center overflow-hidden">
      <div className="relative w-[78%] h-[78%] [transform:perspective(900px)_rotateX(38deg)_rotateZ(-26deg)]">
        <div className="absolute inset-0 translate-x-[12%] translate-y-[22%] rounded-md bg-white shadow-2xl" />
        <div className="absolute inset-x-[8%] top-[6%] h-[70%] rounded-md bg-white shadow-2xl overflow-hidden"><div className="h-[38%] bg-[#0b5d7e]" /><div className="mx-auto -mt-6 w-[48%] rounded bg-white p-2 shadow"><div className="h-2 rounded bg-slate-200 mb-1.5" /><div className="h-2 rounded bg-slate-200 mb-2" /><div className="h-3 rounded bg-[#01bda5]" /></div></div>
      </div>
    </div>
  );
}

export function BlackBand({ h, sub, p }: { h: string; sub?: string; p?: string }) {
  return (
    <section className="bg-black text-white py-[84px] md:py-[110px]"><div className="wrap text-center">
      <h2 className="!text-white">{h}</h2>{sub && <h4 className="mt-3">{sub}</h4>}{p && <p className="mt-3 text-[20px] max-w-[1400px] mx-auto">{p}</p>}
    </div></section>
  );
}

export function BlogCards({ posts = POSTS.slice(0, 3) }: { posts?: typeof POSTS }) {
  return (
    <section className="bg-slate-soft py-[84px]"><div className="wrap">
      <div className="text-center"><Rule /><h2>The best-ever blog</h2><h4 className="mt-3 text-[#222]">Helpful tips, tricks and thought leadership for modern accounting firms.</h4></div>
      <div className="mt-12 grid gap-8 md:grid-cols-3">
        {posts.map((p) => (
          <Link key={p.slug} href={`/blog/${p.slug}`} className="bg-white group block shadow-sm hover:shadow-card transition-shadow">
            <div className="aspect-[22/10] overflow-hidden"><div className="h-full w-full transition-transform duration-500 group-hover:scale-105"><PostArt seed={p.art} /></div></div>
            <div className="p-6">
              <h6 className="font-display uppercase text-[11px] tracking-wider text-[#222]">{p.read}</h6>
              <h3 className="!normal-case !text-[1.6rem] !leading-[1.15] text-[#222] mt-2 !font-light">{p.title}</h3>
              <p className="text-[15px] text-[#7c8794] mt-2">{p.author}: {p.date}</p>
              <p className="text-[15px] mt-4 text-[#33475b]">{p.excerpt}</p>
            </div>
          </Link>
        ))}
      </div>
    </div></section>
  );
}

export function WhyWait({ h = 'Why wait?', p = 'Unleash your inner accounting powerhouse with BookBot. Step into a world of risk-free innovation and watch your capacity soar. Join the BookBot revolution today and run your bookkeeping like a pro.' }: { h?: string; p?: string }) {
  return (
    <section className="bg-white py-[84px] md:py-[100px]"><div className="wrap text-center max-w-[1200px]">
      <Rule /><h2>{h}</h2><p className="copy mt-3">{p}</p>
      <div className="mt-8 flex flex-wrap justify-center gap-4"><Link href="/signup" className="btn">Sign Up Now</Link><Link href="/contact" className="btn !bg-transparent !text-teal border-2 border-teal !shadow-none hover:!bg-teal hover:!text-white">Meet with our team</Link></div>
    </div></section>
  );
}

export function Faq({ items, title = 'Frequently Asked Questions', sub = 'Aside from “what’s for dinner,” we hear these a lot:', bg = 'bg-white' }: { items: Array<[string, string]>; title?: string; sub?: string; bg?: string }) {
  return (
    <section className={`${bg} py-[84px]`}><div className="wrap max-w-[1000px]">
      <div className="text-center"><Rule /><h2>{title}</h2><h4 className="mt-3 text-[#222]">{sub}</h4></div>
      <div className="mt-10 divide-y divide-[#d5dde5] border-y border-[#d5dde5]">
        {items.map(([q, a]) => (
          <details key={q} className="faq group py-5"><summary className="flex items-center justify-between gap-4 font-display text-[1.35rem] text-[#222]">{q}<ChevronDown className="chev shrink-0 text-teal transition-transform" /></summary><p className="copy mt-3 pr-8">{a}</p></details>
        ))}
      </div>
    </div></section>
  );
}

/** Pricing / content pages hero: light background, left copy, art on right. */
export function LightHero({ kicker, h, sub, cta, art = true }: { kicker?: string; h: string; sub: string; cta?: React.ReactNode; art?: boolean }) {
  return (
    <section className="relative bg-white overflow-hidden"><div className="wrap relative grid min-h-[360px] md:min-h-[430px] items-center py-14">
      <div className="relative z-10 max-w-[820px]">{kicker && <p className="font-display uppercase text-[22px] text-[#222] mb-1">{kicker}</p>}<h1 className="!text-[#222]">{h}</h1><h4 className="mt-4 !text-[#222] max-w-[720px]">{sub}</h4>{cta && <div className="mt-8">{cta}</div>}</div>
      {art && <Splash className="absolute right-[-60px] md:right-0 top-1/2 -translate-y-1/2 h-[420px] md:h-[520px] w-auto opacity-90" />}
    </div></section>
  );
}

/** Dark hero for product & company pages. */
export function SpaceHeroBlock({ title, kicker, body, cta = true, align = 'right' }: { title: string; kicker?: string; body?: string; cta?: boolean; align?: 'left' | 'right' }) {
  return (
    <section className="relative text-white bg-[#071326]">
      <SpaceHero className="absolute inset-0 h-full w-full" />
      <div className={`relative wrap pt-[170px] pb-[190px] md:pb-[210px] flex ${align === 'right' ? 'md:justify-end' : ''}`}>
        <div className="max-w-[640px] md:mr-[6%] reveal"><h1 className="!text-white">{title}</h1>{kicker && <h3 className="mt-3 !text-[1.9rem] !leading-[1.2]">{kicker}</h3>}{body && <p className="mt-4 text-[24px] leading-[1.25] text-white/95">{body}</p>}
          {cta && <div className="mt-9"><Link href="/contact" className="btn">Book a demo</Link></div>}</div>
      </div>
      <Wave className="absolute bottom-[-1px] left-0 w-full h-[70px] md:h-[110px]" />
    </section>
  );
}

export function renderSection(s: Section, i: number) {
  if (s.type === 'imageText') return <ImageText key={i} h={s.h} p={s.p} side={s.side} color={i % 2 ? '#20aac1' : '#98a1b0'}><Mock spec={s.mock} /></ImageText>;
  if (s.type === 'center') return (
    <section key={i} className="bg-slate-soft py-[84px]"><div className="wrap max-w-[1000px] text-center"><h2>{s.h}</h2>{s.p.map((t, j) => <p key={j} className="copy mt-4 max-w-[860px] mx-auto">{t}</p>)}<div className="mt-12 max-w-[760px] mx-auto"><Mock spec={s.mock} /></div></div></section>
  );
  return (
    <section key={i} className="bg-slate-soft pb-[90px] -mt-px"><div className="wrap max-w-[1000px] grid gap-12 md:grid-cols-2">
      {[s.left, s.right].map((c, k) => <div key={k}><h2 className="!text-[clamp(1.8rem,3vw,2.6rem)]">{c.h}</h2>{c.p.map((t, j) => <p key={j} className="copy mt-4">{t}</p>)}</div>)}
    </div></section>
  );
}
export { TeamArt as TeamPhoto };
export type { MockSpec, Product };
