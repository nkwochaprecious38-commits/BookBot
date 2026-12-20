import { getCtx, canUse, canWrite } from '@/lib/org';
import { listClients } from '@/lib/data';
import { uploadDocument, deleteDocument } from '@/app/actions/app';
import { ActionForm, Submit, RowAction } from '@/components/app/Forms';
import { PageHead, Table, Empty, Locked, ClientSelect } from '@/components/app/Bits';
import { dateFmt } from '@/lib/format';
export const metadata = { title: 'Documents' };
const FOLDERS = ['General', 'Bank statements', 'Receipts', 'Tax forms', 'Contracts', 'Workpapers'];
const size = (n: number) => (n > 1e6 ? `${(n / 1e6).toFixed(1)} MB` : `${Math.max(1, Math.round(n / 1e3))} KB`);
export default async function Documents({ searchParams }: { searchParams: Promise<{ q?: string; client?: string }> }) {
  const ctx = await getCtx(); if (!canUse(ctx, 'documents')) return <Locked name="Documents" plan="Starter" />;
  const sp = await searchParams; const clients = await listClients(ctx); const w = canWrite(ctx);
  let q = ctx.supabase.from('bb_documents').select('*, clients:bb_clients(name)').eq('org_id', ctx.orgId).order('created_at', { ascending: false }).limit(200);
  if (sp.q) q = q.ilike('name', `%${sp.q.replace(/[%_]/g, '')}%`); if (sp.client) q = q.eq('client_id', sp.client);
  const { data } = await q;
  return (
    <>
      <PageHead title="Documents" sub="Private, per-firm storage organized by client and folder. Files up to 10 MB: PDF, images, CSV, Excel, Word, text." />
      {w && <ActionForm action={uploadDocument} className="card p-5 mb-6"><div className="grid gap-3 md:grid-cols-4"><ClientSelect clients={clients} allowNone /><select name="folder" className="input" aria-label="Folder">{FOLDERS.map((f) => <option key={f}>{f}</option>)}</select><input type="file" name="file" required className="input md:col-span-2" aria-label="File" /></div><div className="mt-3"><Submit pendingText="Uploading…">Upload</Submit></div></ActionForm>}
      <form className="flex gap-2 mb-3"><input name="q" defaultValue={sp.q} placeholder="Search file names…" className="input max-w-xs" aria-label="Search" /><select name="client" defaultValue={sp.client ?? ''} className="input !w-auto" aria-label="Client"><option value="">All clients</option>{clients.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}</select><button className="abtn abtn-ghost">Search</button></form>
      {(data ?? []).length === 0 ? <Empty title="No documents found" body="Upload statements, receipts and workpapers to keep them with the client." /> : (
        <Table head={['Name', 'Client', 'Folder', 'Size', 'Uploaded', '']}>{data!.map((d) => (
          <tr key={d.id}><td className="td font-medium"><a className="text-teal hover:underline" href={`/app/documents/${d.id}/download`}>{d.name}</a></td><td className="td">{(d.clients as { name: string } | null)?.name ?? '—'}</td><td className="td">{d.folder}</td><td className="td">{size(d.size_bytes)}</td><td className="td">{dateFmt(d.created_at)}</td><td className="td text-right">{w && <RowAction action={deleteDocument} label="Delete" danger confirm="Delete this file?"><input type="hidden" name="id" value={d.id} /></RowAction>}</td></tr>))}</Table>)}
    </>
  );
}
