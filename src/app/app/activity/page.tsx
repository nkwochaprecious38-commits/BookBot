import { getCtx, canUse, canWrite } from '@/lib/org';
import { listClients } from '@/lib/data';
import { postMessage, toggleResolved } from '@/app/actions/app';
import { ActionForm, Submit, RowAction } from '@/components/app/Forms';
import { PageHead, Pill, Empty, Locked, ClientSelect } from '@/components/app/Bits';
import { dateFmt } from '@/lib/format';
export const metadata = { title: 'Activity Hub' };
export default async function Activity({ searchParams }: { searchParams: Promise<{ client?: string }> }) {
  const ctx = await getCtx(); if (!canUse(ctx, 'activity')) return <Locked name="Activity Hub" plan="Starter" />;
  const sp = await searchParams; const clients = await listClients(ctx); const w = canWrite(ctx);
  let q = ctx.supabase.from('bb_activity').select('*, clients:bb_clients(name)').eq('org_id', ctx.orgId).order('created_at', { ascending: false }).limit(300);
  if (sp.client) q = q.eq('client_id', sp.client);
  const { data } = await q; const all = data ?? []; const top = all.filter((a) => !a.parent_id); const replies = (id: string) => all.filter((a) => a.parent_id === id).reverse();
  return (
    <>
      <PageHead title="Activity Hub" sub="Questions, requests and updates tied to the client they concern." />
      {w && <ActionForm action={postMessage} className="card p-5 mb-6"><div className="grid gap-3 md:grid-cols-[1fr_200px_160px]"><textarea name="body" required rows={2} placeholder="Write a message or request…" className="input" /><ClientSelect clients={clients} allowNone /><select name="kind" className="input" aria-label="Type"><option value="message">Message</option><option value="request">Request</option></select></div><div className="mt-3"><Submit>Post</Submit></div></ActionForm>}
      <form className="mb-4"><select name="client" defaultValue={sp.client ?? ''} className="input !w-auto inline-block" aria-label="Client filter"><option value="">All clients</option>{clients.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}</select><button className="abtn abtn-ghost ml-2">Filter</button></form>
      {top.length === 0 ? <Empty title="No conversations yet" body="Post the first message to start a thread." /> : (
        <div className="space-y-4 max-w-3xl">{top.map((a) => (
          <article key={a.id} className="card p-4"><div className="flex items-start gap-3"><span className="h-8 w-8 rounded-full bg-[#101d3d] text-white grid place-items-center text-[12px] font-semibold shrink-0">{(a.author_name ?? '?').slice(0, 1).toUpperCase()}</span>
            <div className="flex-1 min-w-0"><p className="text-[13px]"><b>{a.author_name}</b> <span className="text-[#6b7f94]">· {dateFmt(a.created_at)}{a.clients ? ` · ${(a.clients as { name: string }).name}` : ''}</span> {a.kind === 'request' && <Pill s={a.resolved ? 'resolved' : 'open'} />}</p><p className="text-[14px] mt-1 whitespace-pre-wrap break-words">{a.body}</p>
              {replies(a.id).map((r) => <div key={r.id} className="mt-3 pl-3 border-l-2 border-[#dfe7ee] text-[13px]"><b>{r.author_name}</b> <span className="text-[#6b7f94]">· {dateFmt(r.created_at)}</span><p className="whitespace-pre-wrap break-words">{r.body}</p></div>)}
              {w && <div className="mt-3 flex flex-wrap items-start gap-3"><ActionForm action={postMessage} className="flex gap-2 flex-1 min-w-[240px]"><input type="hidden" name="parent_id" value={a.id} /><input type="hidden" name="client_id" value={a.client_id ?? ''} /><input name="body" required placeholder="Reply…" className="input !py-1.5" aria-label="Reply" /><Submit className="abtn abtn-ghost">Reply</Submit></ActionForm>{a.kind === 'request' && <RowAction action={toggleResolved} label={a.resolved ? 'Reopen' : 'Resolve'}><input type="hidden" name="id" value={a.id} /><input type="hidden" name="resolved" value={String(!a.resolved)} /></RowAction>}</div>}</div></div></article>))}</div>)}
    </>
  );
}
