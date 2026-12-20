import Link from 'next/link';
import { getCtx } from '@/lib/org';
import { markNotifications } from '@/app/actions/app';
import { ActionForm, Submit } from '@/components/app/Forms';
import { PageHead, Empty } from '@/components/app/Bits';
import { dateFmt } from '@/lib/format';
export const metadata = { title: 'Notifications' };
export default async function Notifications() {
  const ctx = await getCtx();
  const { data } = await ctx.supabase.from('bb_notifications').select('*').eq('org_id', ctx.orgId).order('created_at', { ascending: false }).limit(100);
  return (
    <>
      <PageHead title="Notifications" actions={(data ?? []).some((n) => !n.read) ? <ActionForm action={markNotifications} reset={false}><Submit className="abtn abtn-ghost">Mark all read</Submit></ActionForm> : undefined} />
      {(data ?? []).length === 0 ? <Empty title="You’re all caught up" body="Alerts about review queues, flags and connections appear here." /> : (
        <ul className="card divide-y divide-[#eef2f6] max-w-2xl">{data!.map((n) => <li key={n.id} className={`p-4 ${n.read ? '' : 'bg-[#f3fafc]'}`}><p className="text-[14px] font-medium text-[#101d3d]">{!n.read && <span className="inline-block h-2 w-2 rounded-full bg-[#00a4bd] mr-2" />}{n.href ? <Link href={n.href} className="hover:underline">{n.title}</Link> : n.title}</p>{n.body && <p className="text-[13px] text-[#516f90]">{n.body}</p>}<p className="text-[11px] text-[#6b7f94] mt-1">{dateFmt(n.created_at)}</p></li>)}</ul>)}
    </>
  );
}
