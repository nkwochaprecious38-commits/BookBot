import { notFound } from 'next/navigation';
import type { Metadata } from 'next';
import { PRODUCTS, getProduct } from '@/content/products';
import { SpaceHeroBlock, renderSection, Faq, BlackBand, WhyWait } from '@/components/site/Sections';

export const dynamicParams = false;
export const generateStaticParams = () => PRODUCTS.map((p) => ({ slug: p.slug }));
export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const p = getProduct((await params).slug); return p ? { title: p.name, description: p.short } : {};
}
export default async function Product({ params }: { params: Promise<{ slug: string }> }) {
  const p = getProduct((await params).slug); if (!p) notFound();
  return (
    <>
      <SpaceHeroBlock title={p.name + (p.status ? ` (${p.status})` : '')} kicker={p.kicker} body={p.heroBody} />
      {p.sections.map(renderSection)}
      <Faq items={p.faq} />
      <BlackBand h="Bookkeeping is for bots. Driving client value is for humans." p="Bring your firm into the future with BookBot, an all-in-one platform to manage bookkeeping, coordinate your team and grow your practice, while your clients get a smoother experience." />
      <WhyWait h="Ready to try it?" p={`Start with a free sandbox, then pick the plan that fits your firm. ${p.name} is included.`} />
    </>
  );
}
