import Link from 'next/link';
import { Rule } from './Sections';
export const TitleBar = ({ kicker, h, sub }: { kicker?: string; h: string; sub?: string }) => (
  <section className="bg-white pt-16 pb-12 border-b border-[#e6ecf1]"><div className="wrap max-w-[1100px]">{kicker && <p className="font-display uppercase text-teal text-[18px] tracking-wider">{kicker}</p>}<h1 className="!text-[#222] !text-[clamp(2.4rem,5vw,3.8rem)]">{h}</h1>{sub && <h4 className="mt-3 !text-[#33475b] !font-light">{sub}</h4>}</div></section>
);
export const Prose = ({ children }: { children: React.ReactNode }) => <div className="wrap max-w-[860px] py-14 [&_h2]:!text-[1.8rem] [&_h2]:mt-10 [&_h2]:mb-3 [&_p]:copy [&_p]:mt-3 [&_li]:mt-2 [&_ul]:list-disc [&_ul]:pl-6 [&_p]:text-[#33475b] [&_li]:text-[#33475b]">{children}</div>;
export const Cta = ({ h, p, href, label }: { h: string; p: string; href: string; label: string }) => (
  <section className="bg-slate-soft py-[70px] text-center"><div className="wrap max-w-[900px]"><Rule /><h2>{h}</h2><p className="copy mt-3">{p}</p><Link href={href} className="btn mt-7">{label}</Link></div></section>
);
