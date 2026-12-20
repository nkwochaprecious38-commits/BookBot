import Link from 'next/link';
import { getCtx } from '@/lib/org';
import { logout } from '@/app/actions/auth';
import Sidebar from '@/components/app/Sidebar';
import { Bell } from 'lucide-react';
export const metadata = { title: { default: 'Workspace', template: '%s | BookBot' }, robots: { index: false } };
export const dynamic = 'force-dynamic';

export default async function AppLayout({ children }: { children: React.ReactNode }) {
  const ctx = await getCtx();
  const { count } = await ctx.supabase.from('bb_notifications').select('id', { count: 'exact', head: true }).eq('read', false);
  return (
    <div className="app-shell">
      <Sidebar modules={ctx.limits.modules} unread={count ?? 0}>
        <header className="h-[60px] bg-white border-b border-[#e3eaf1] flex items-center justify-between pl-16 lg:pl-8 pr-4 sm:pr-8 sticky top-0 z-20">
          <div className="min-w-0"><p className="text-[14px] font-semibold text-[#101d3d] truncate">{ctx.orgName}</p><p className="text-[11px] text-[#6b7f94]">{ctx.limits.name} plan · {ctx.role}</p></div>
          <div className="flex items-center gap-3">
            <Link href="/app/notifications" aria-label="Notifications" className="relative p-2 text-[#33475b]"><Bell size={19} />{(count ?? 0) > 0 && <span className="absolute top-1 right-1 h-2.5 w-2.5 rounded-full bg-[#ffaf03]" />}</Link>
            <span className="hidden sm:block text-[13px] text-[#516f90]">{ctx.fullName}</span>
            <form action={logout}><button className="abtn abtn-ghost !py-1.5 !text-[13px]">Log out</button></form>
          </div>
        </header>
        {!ctx.limits.active && <div className="bg-[#fff8e5] border-b border-[#f3dfa5] text-[13px] text-[#6b4a00] px-8 py-2 flex flex-wrap gap-2 justify-between"><span>You’re in the free sandbox ({ctx.limits.maxClients} clients, {ctx.limits.aiCredits} AI actions per month).</span><Link href="/app/billing" className="font-semibold underline">Choose a plan</Link></div>}
        <main className="p-4 sm:p-8 pt-6 flex-1 max-w-[1400px] w-full">{children}</main>
      </Sidebar>
    </div>
  );
}
