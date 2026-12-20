'use client';
import Link from 'next/link';
import Image from 'next/image';
import { usePathname } from 'next/navigation';
import { useState } from 'react';
import { Menu, X, Lock, LayoutDashboard, Users, Landmark, ListChecks, Scale, FileText, KanbanSquare, KeyRound, Rocket, BarChart3, ShieldAlert, MessagesSquare, Calculator, CalendarCheck, UserCog, Settings, CreditCard, Bell } from 'lucide-react';

export const NAV = [
  { group: 'Overview', items: [{ href: '/app', label: 'Firm Insights', icon: LayoutDashboard, mod: '' }, { href: '/app/onboarding', label: 'Onboarding', icon: Rocket, mod: 'onboarding' }] },
  { group: 'Bookkeeping', items: [
    { href: '/app/clients', label: 'Clients', icon: Users, mod: 'clients' }, { href: '/app/connections', label: 'Smart Connect', icon: Landmark, mod: 'connections' },
    { href: '/app/transactions', label: 'Transaction Manager', icon: ListChecks, mod: 'transactions' }, { href: '/app/bank-rec', label: 'Auto Bank Rec', icon: Scale, mod: 'bank-rec' },
    { href: '/app/je', label: 'JE Automation', icon: Calculator, mod: 'je' }, { href: '/app/bot-review', label: 'Bot Review', icon: ShieldAlert, mod: 'bot-review' }] },
  { group: 'Workflow', items: [
    { href: '/app/close', label: 'Close Tracker', icon: CalendarCheck, mod: 'close' }, { href: '/app/work', label: 'Work', icon: KanbanSquare, mod: 'work' },
    { href: '/app/activity', label: 'Activity Hub', icon: MessagesSquare, mod: 'activity' }, { href: '/app/documents', label: 'Documents', icon: FileText, mod: 'documents' },
    { href: '/app/passwords', label: 'Password Manager', icon: KeyRound, mod: 'passwords' }, { href: '/app/insights', label: 'Transaction Insights', icon: BarChart3, mod: 'insights' }] },
  { group: 'Account', items: [{ href: '/app/team', label: 'Team', icon: UserCog, mod: '' }, { href: '/app/billing', label: 'Billing', icon: CreditCard, mod: '' }, { href: '/app/notifications', label: 'Notifications', icon: Bell, mod: '' }, { href: '/app/settings', label: 'Settings', icon: Settings, mod: '' }] },
];

export default function Sidebar({ modules, unread, children }: { modules: string[]; unread: number; children: React.ReactNode }) {
  const path = usePathname();
  const [open, setOpen] = useState(false);
  const nav = (
    <nav className="px-3 pb-6 space-y-5" aria-label="Application">
      {NAV.map((g) => (
        <div key={g.group}>
          <p className="px-3 mb-1 text-[11px] font-semibold uppercase tracking-wider text-white/50">{g.group}</p>
          {g.items.map((i) => {
            const locked = i.mod && !modules.includes(i.mod);
            const active = i.href === '/app' ? path === '/app' : path.startsWith(i.href);
            const Icon = i.icon;
            return (
              <Link key={i.href} href={i.href} onClick={() => setOpen(false)} aria-current={active ? 'page' : undefined}
                className={`flex items-center gap-3 rounded-md px-3 py-2 text-[14px] ${active ? 'bg-white/15 text-white font-semibold' : 'text-white/80 hover:bg-white/10'}`}>
                <Icon size={17} /><span className="flex-1">{i.label}</span>
                {locked && <Lock size={13} className="text-[#ffaf03]" aria-label="Upgrade required" />}
                {i.href === '/app/notifications' && unread > 0 && <span className="text-[11px] bg-[#ffaf03] text-black rounded-full px-1.5 font-bold">{unread}</span>}
              </Link>
            );
          })}
        </div>
      ))}
    </nav>
  );
  return (
    <div className="min-h-screen flex bg-[#f4f7fa]">
      <aside className="hidden lg:block w-[250px] shrink-0 bg-[#101d3d] text-white sticky top-0 h-screen overflow-y-auto">
        <Link href="/app" className="block px-5 py-5"><Image src="/logo-white.png" alt="BookBot" width={140} height={47} className="h-[38px] w-auto" /></Link>{nav}
      </aside>
      {open && <div className="lg:hidden fixed inset-0 z-40 flex"><div className="w-[270px] bg-[#101d3d] text-white overflow-y-auto"><div className="flex items-center justify-between px-5 py-4"><Image src="/logo-white.png" alt="BookBot" width={120} height={40} className="h-[32px] w-auto" /><button onClick={() => setOpen(false)} aria-label="Close menu"><X /></button></div>{nav}</div><button className="flex-1 bg-black/50" aria-label="Close menu" onClick={() => setOpen(false)} /></div>}
      <div className="flex-1 min-w-0 flex flex-col">
        <button className="lg:hidden fixed top-3 left-3 z-30 bg-white border border-[#dfe7ee] rounded p-2 shadow" aria-label="Open menu" onClick={() => setOpen(true)}><Menu size={20} /></button>
        {children}
      </div>
    </div>
  );
}
