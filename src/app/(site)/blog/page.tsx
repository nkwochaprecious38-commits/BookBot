import Link from 'next/link';
import type { Metadata } from 'next';
import { TitleBar } from '@/components/site/PageBits';
import { PostArt } from '@/components/site/Art';
import { POSTS } from '@/content/blog';
export const metadata: Metadata = { title: 'Blog' };
export default function Blog() {
  return (<>
    <TitleBar kicker="Blog" h="The best-ever blog" sub="Tips, tricks and thought leadership for modern accounting firms." />
    <section className="bg-slate-soft py-16"><div className="wrap grid gap-8 md:grid-cols-2 lg:grid-cols-3">
      {POSTS.map((p) => (<Link key={p.slug} href={`/blog/${p.slug}`} className="bg-white group block shadow-sm hover:shadow-card transition-shadow"><div className="aspect-[22/10] overflow-hidden"><PostArt seed={p.art} /></div><div className="p-6"><h6 className="font-display uppercase text-[11px] tracking-wider">{p.read}</h6><h3 className="!normal-case !text-[1.6rem] !leading-[1.15] mt-2 !font-light text-[#222]">{p.title}</h3><p className="text-[15px] text-[#7c8794] mt-2">{p.author}: {p.date}</p><p className="text-[15px] mt-3">{p.excerpt}</p></div></Link>))}
    </div></section>
  </>);
}
