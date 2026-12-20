import Link from 'next/link';
import type { Metadata } from 'next';
import { TitleBar } from '@/components/site/PageBits';
import { GUIDES } from '@/content/pages';
export const metadata: Metadata = { title: 'Tools and Guides' };
export default function Resources() {
  return (<>
    <TitleBar kicker="Resources & Education" h="Tools and guides" sub="Practical resources to help your firm automate with confidence." />
    <section className="bg-slate-soft py-16"><div className="wrap grid gap-6 md:grid-cols-2 lg:grid-cols-3">
      {GUIDES.map((g) => <Link key={g.title} href={g.href} {...(g.href.endsWith('.csv') ? { download: true } : {})} className="bg-white p-8 shadow-sm hover:shadow-card transition-shadow border-t-4 border-teal block"><span className="badge !bg-teal-100 !text-[#0a6a7d] font-ui">{g.tag}</span><h3 className="!normal-case !text-[1.5rem] !text-[#222] mt-3">{g.title}</h3><p className="copy mt-2 !text-[18px]">{g.desc}</p></Link>)}
    </div></section>
  </>);
}
