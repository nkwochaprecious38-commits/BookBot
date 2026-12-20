import { getCtx, canUse, canWrite } from '@/lib/org';
import { listClients } from '@/lib/data';
import { addTask, setTaskStatus, deleteTask } from '@/app/actions/app';
import { ActionForm, Submit, RowAction } from '@/components/app/Forms';
import { PageHead, Pill, Empty, Locked, ClientSelect } from '@/components/app/Bits';
import { dateFmt } from '@/lib/format';
export const metadata = { title: 'Work' };
const COLS = [['todo', 'To do'], ['in_progress', 'In progress'], ['blocked', 'Blocked'], ['done', 'Done']] as const;
export default async function Work({ searchParams }: { searchParams: Promise<{ client?: string; mine?: string }> }) {
  const ctx = await getCtx(); if (!canUse(ctx, 'work')) return <Locked name="Work" plan="Starter" />;
  const sp = await searchParams; const clients = await listClients(ctx); const w = canWrite(ctx);
  const { data: members } = await ctx.supabase.from('bb_org_members').select('user_id,full_name,email').eq('org_id', ctx.orgId);
  let q = ctx.supabase.from('bb_tasks').select('*, clients:bb_clients(name)').eq('org_id', ctx.orgId).order('due_date', { ascending: true, nullsFirst: false }).limit(300);
  if (sp.client) q = q.eq('client_id', sp.client); if (sp.mine) q = q.eq('assignee_id', ctx.user.id);
  const { data } = await q; const tasks = data ?? []; const today = new Date().toISOString().slice(0, 10);
  const name = (id: string | null) => (members ?? []).find((m) => m.user_id === id)?.full_name ?? '';
  return (
    <>
      <PageHead title="Work" sub="Tasks and projects for the whole firm. Completing a recurring task creates the next one automatically." />
      {w && <ActionForm action={addTask} className="card p-5 mb-6"><div className="grid gap-3 md:grid-cols-6"><input name="title" required placeholder="Task title" className="input md:col-span-2" /><ClientSelect clients={clients} allowNone /><select name="assignee_id" className="input" aria-label="Assignee"><option value="">Unassigned</option>{(members ?? []).map((m) => <option key={m.user_id} value={m.user_id}>{m.full_name ?? m.email}</option>)}</select><input name="due_date" type="date" className="input" aria-label="Due date" /><select name="priority" defaultValue="normal" className="input" aria-label="Priority"><option value="low">Low</option><option value="normal">Normal</option><option value="high">High</option></select></div><div className="mt-3 flex flex-wrap gap-3"><input name="project" placeholder="Project (optional)" className="input !w-52" /><select name="recurring" className="input !w-44" aria-label="Recurring"><option value="">Not recurring</option><option value="weekly">Weekly</option><option value="monthly">Monthly</option><option value="quarterly">Quarterly</option></select><Submit>Add task</Submit></div></ActionForm>}
      <form className="flex gap-2 mb-4"><select name="client" defaultValue={sp.client ?? ''} className="input !w-auto" aria-label="Client filter"><option value="">All clients</option>{clients.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}</select><label className="flex items-center gap-1.5 text-[13px]"><input type="checkbox" name="mine" value="1" defaultChecked={!!sp.mine} />Assigned to me</label><button className="abtn abtn-ghost">Apply</button></form>
      {tasks.length === 0 ? <Empty title="No tasks yet" body="Create a task above to start organizing your firm’s work." /> : (
        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">{COLS.map(([st, label]) => (
          <section key={st} aria-label={label} className="bg-[#eaf0f6] rounded-lg p-3"><h2 className="text-[13px] font-semibold text-[#33475b] mb-3">{label} <span className="text-[#6b7f94] font-normal">({tasks.filter((t) => t.status === st).length})</span></h2>
            <div className="space-y-2">{tasks.filter((t) => t.status === st).map((t) => (
              <div key={t.id} className="card p-3"><p className="text-[14px] font-medium text-[#101d3d]">{t.title}</p>
                <p className="text-[12px] text-[#6b7f94] mt-1">{(t.clients as { name: string } | null)?.name}{t.project ? ` · ${t.project}` : ''}</p>
                <div className="flex flex-wrap items-center gap-1.5 mt-2 text-[11px]">{t.due_date && <span className={`badge ${t.due_date < today && t.status !== 'done' ? '!bg-[#fde7e7] !text-[#b42318]' : ''}`}>Due {dateFmt(t.due_date)}</span>}{t.priority === 'high' && <Pill s="high" />}{t.recurring && <span className="badge">↻ {t.recurring}</span>}{t.assignee_id && <span className="badge">{name(t.assignee_id)}</span>}</div>
                {w && <div className="flex flex-wrap gap-1.5 mt-3">{COLS.filter(([s2]) => s2 !== st).map(([s2, l2]) => <RowAction key={s2} action={setTaskStatus} label={`→ ${l2}`}><input type="hidden" name="id" value={t.id} /><input type="hidden" name="status" value={s2} /></RowAction>)}<RowAction action={deleteTask} label="×" danger confirm="Delete task?"><input type="hidden" name="id" value={t.id} /></RowAction></div>}
              </div>))}</div></section>))}</div>)}
    </>
  );
}
