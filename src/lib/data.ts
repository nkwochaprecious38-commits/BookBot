import 'server-only';
import type { Ctx } from './org';
export async function listClients(ctx: Ctx, includeArchived = false) {
  let q = ctx.supabase.from('bb_clients').select('id,name,status,industry,entity_type,contact_email,created_at').eq('org_id', ctx.orgId).order('name');
  if (!includeArchived) q = q.neq('status', 'archived');
  const { data } = await q; return data ?? [];
}
export const count = async (ctx: Ctx, table: string, filter?: (q: any) => any) => { // eslint-disable-line @typescript-eslint/no-explicit-any
  let q: any = ctx.supabase.from(`bb_${table}`).select('id', { count: 'exact', head: true }).eq('org_id', ctx.orgId); // eslint-disable-line @typescript-eslint/no-explicit-any
  if (filter) q = filter(q); const { count: c } = await q; return (c as number | null) ?? 0;
};
