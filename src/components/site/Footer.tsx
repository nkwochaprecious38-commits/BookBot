import Link from 'next/link';
import Image from 'next/image';
import { PRODUCT_NAV, COMPANY_NAV, RESOURCE_FOOT } from '@/content/site';
import { POSTS } from '@/content/blog';
import { PostArt } from './Art';
import { ArrowUp } from 'lucide-react';

const Col = ({ title, items }: { title: string; items: { label: string; href: string }[] }) => (
  <div>
    <h5 className="font-display text-[22px] text-[#cfe4ef] mb-5">{title}</h5>
    <ul className="space-y-[10px]">{items.map((i) => <li key={i.label}><Link href={i.href} className="text-[#8fdcec] hover:text-white text-[18px] leading-tight">{i.label}</Link></li>)}</ul>
  </div>
);

export default function Footer() {
  const p = POSTS[0];
  return (
    <footer className="bg-slate-footer text-white pt-[100px] pb-10">
      <div className="wrap grid gap-12 md:grid-cols-2 lg:grid-cols-4">
        <Col title="Product" items={PRODUCT_NAV} />
        <Col title="Company" items={COMPANY_NAV} />
        <Col title="Resources" items={RESOURCE_FOOT} />
        <div>
          <h5 className="font-display text-[22px] text-[#cfe4ef] mb-5">Recent News</h5>
          <Link href={`/blog/${p.slug}`} className="block group">
            <div className="aspect-[16/7] overflow-hidden"><PostArt seed={p.art} /></div>
            <h6 className="font-display uppercase text-[19px] leading-snug mt-3 group-hover:text-[#8fdcec]">{p.title}</h6>
          </Link>
          <p className="text-[15px] mt-2 text-[#dbe6ee]">{p.excerpt}</p>
        </div>
      </div>
      <div className="wrap mt-14">
        <hr className="border-[#1f2f40]" />
        <div className="pt-7 flex flex-col gap-5 md:flex-row md:items-end md:justify-between">
          <div>
            <Image src="/logo-white.png" alt="BookBot" width={170} height={57} className="h-[50px] w-auto" />
            <div className="mt-3 text-[#8fdcec] text-[17px] space-x-3"><Link href="/legal">Legal</Link><Link href="/privacy">Privacy Policy</Link><Link href="/security">Security</Link></div>
            <p className="mt-2 text-[15px]">© {new Date().getFullYear()} BookBot. All rights reserved.</p>
          </div>
          <a href="#top" className="inline-flex items-center gap-2 text-[#8fdcec] hover:text-white text-[17px]"><ArrowUp size={16} />Return to Top</a>
        </div>
      </div>
    </footer>
  );
}
