import { notFound } from 'next/navigation';
import Link from 'next/link';
import type { Metadata } from 'next';
import { POSTS, getPost } from '@/content/blog';
import { PostArt } from '@/components/site/Art';
import { WhyWait } from '@/components/site/Sections';
export const dynamicParams = false;
export const generateStaticParams = () => POSTS.map((p) => ({ slug: p.slug }));
export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> { const p = getPost((await params).slug); return p ? { title: p.title, description: p.excerpt } : {}; }
export default async function Post({ params }: { params: Promise<{ slug: string }> }) {
  const p = getPost((await params).slug); if (!p) notFound();
  return (<>
    <article>
      <div className="h-[260px] md:h-[340px] overflow-hidden"><PostArt seed={p.art} /></div>
      <div className="wrap max-w-[780px] py-14">
        <h6 className="font-display uppercase text-[13px] tracking-wider text-teal">{p.read}</h6>
        <h1 className="!text-[#222] !normal-case !text-[clamp(2rem,4.5vw,3rem)] mt-2">{p.title}</h1>
        <p className="text-[#7c8794] mt-2">{p.author} · {p.date}</p>
        <div className="mt-8">{p.body.map((b, i) => <div key={i}>{b.h && <h2 className="!text-[1.7rem] mt-9 !normal-case">{b.h}</h2>}<p className="copy mt-3">{b.p}</p></div>)}</div>
        <Link href="/blog" className="mt-10 inline-block text-teal font-bold">← Back to the blog</Link>
      </div>
    </article>
    <WhyWait />
  </>);
}
