'use client';
import Link from 'next/link';
import Image from 'next/image';
import { usePathname } from 'next/navigation';
import { useEffect, useState } from 'react';
import { ChevronDown, Menu, X, Search } from 'lucide-react';
import { PRODUCT_NAV, WHY_NAV, RESOURCE_NAV, type NavItem } from '@/content/site';

const SOLID = ['/pricing', '/blog', '/knowledge', '/resources', '/legal', '/privacy', '/security', '/events', '/press', '/careers'];
const MENUS: Array<{ label: string; href?: string; items?: NavItem[]; cols?: number }> = [
  { label: 'Platform', items: PRODUCT_NAV, cols: 2 },
  { label: 'Pricing', href: '/pricing' },
  { label: 'Why BookBot?', items: WHY_NAV },
  { label: 'Resources & Education', items: RESOURCE_NAV },
];

export default function Header() {
  const path = usePathname();
  const solid = SOLID.some((p) => path === p || path.startsWith(p + '/'));
  const [open, setOpen] = useState<string | null>(null);
  const [mobile, setMobile] = useState(false);
  const [acc, setAcc] = useState<string | null>(null);
  useEffect(() => { setMobile(false); setOpen(null); }, [path]);
  useEffect(() => { document.body.style.overflow = mobile ? 'hidden' : ''; }, [mobile]);

  const txt = solid ? 'text-[#1d2d44]' : 'text-white';
  return (
    <header className={`${solid ? 'bg-white shadow-[0_1px_0_#e6ecf1] relative' : 'absolute inset-x-0 top-0'} z-50`} onMouseLeave={() => setOpen(null)}>
      <div className="flex h-[84px] items-center justify-between px-5 lg:px-8">
        <Link href="/" aria-label="BookBot home" className="shrink-0">
          <Image src={solid ? '/logo.png' : '/logo-white.png'} alt="BookBot" width={150} height={50} priority className="h-[46px] w-auto" />
        </Link>
        <nav className={`hidden lg:flex items-center gap-9 font-body font-bold text-[17px] ${txt}`} aria-label="Main">
          {MENUS.map((m) => m.items ? (
            <div key={m.label} className="relative" onMouseEnter={() => setOpen(m.label)}>
              <button className="flex items-center gap-1 py-6 hover:opacity-80" aria-expanded={open === m.label} onClick={() => setOpen(open === m.label ? null : m.label)}>
                {m.label}<ChevronDown size={14} />
              </button>
              {open === m.label && (
                <div className={`absolute left-1/2 -translate-x-1/2 top-[68px] bg-white text-[#1d2d44] shadow-[0_18px_40px_rgba(0,0,0,.22)] border-t-[3px] border-teal p-4 grid gap-x-8 gap-y-0 ${m.cols === 2 ? 'grid-cols-2 w-[520px]' : 'w-[290px]'}`}>
                  {m.items.map((i) => (
                    <Link key={i.href} href={i.href} className="px-3 py-2.5 text-[17px] font-normal hover:bg-slate-soft hover:text-teal rounded">{i.label}</Link>
                  ))}
                  {m.label === 'Platform' && <Link href="/platform" className="col-span-2 mt-2 border-t border-slate-200 px-3 pt-3 text-[17px] font-bold text-teal">Platform overview →</Link>}
                </div>
              )}
            </div>
          ) : (
            <Link key={m.label} href={m.href!} className={`py-6 hover:opacity-80 ${path === m.href ? `border-b-2 ${solid ? 'border-teal' : 'border-white'}` : ''}`}>{m.label}</Link>
          ))}
        </nav>
        <div className="hidden lg:flex items-center gap-3">
          <button aria-label="Search" className={txt}><Search size={18} /></button>
          <Link href="/login" className={`font-body font-bold text-[17px] ${txt} px-2`}>Log in</Link>
          <Link href="/signup" className="btn !py-2.5 !px-4 !text-[13px]">Sign Up Now</Link>
          <Link href="/contact" className={`btn !py-2.5 !px-4 !text-[13px] !bg-transparent border-2 ${solid ? 'border-teal !text-teal' : 'border-white'} !shadow-none`}>Meet with our team</Link>
        </div>
        <button className={`lg:hidden ${txt}`} aria-label="Toggle menu" aria-expanded={mobile} onClick={() => setMobile(!mobile)}>{mobile ? <X size={28} /> : <Menu size={28} />}</button>
      </div>

      {mobile && (
        <div className="lg:hidden fixed inset-0 top-[84px] bg-white overflow-y-auto text-[#1d2d44] font-body z-50">
          <div className="p-5 space-y-1">
            {MENUS.map((m) => m.items ? (
              <div key={m.label} className="border-b border-slate-200">
                <button className="flex w-full items-center justify-between py-4 text-[20px] font-bold" onClick={() => setAcc(acc === m.label ? null : m.label)} aria-expanded={acc === m.label}>
                  {m.label}<ChevronDown size={18} className={acc === m.label ? 'rotate-180' : ''} />
                </button>
                {acc === m.label && <div className="pb-3 pl-3">{m.items.map((i) => <Link key={i.href} href={i.href} className="block py-2.5 text-[18px]">{i.label}</Link>)}</div>}
              </div>
            ) : <Link key={m.label} href={m.href!} className="block border-b border-slate-200 py-4 text-[20px] font-bold">{m.label}</Link>)}
            <div className="flex flex-col gap-3 pt-6">
              <Link href="/signup" className="btn text-center">Sign Up Now</Link>
              <Link href="/contact" className="btn text-center !bg-transparent !text-teal border-2 border-teal !shadow-none">Meet with our team</Link>
              <Link href="/login" className="text-center font-bold text-teal pt-2">Log in</Link>
            </div>
          </div>
        </div>
      )}
    </header>
  );
}
