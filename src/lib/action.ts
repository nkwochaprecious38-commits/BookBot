import 'server-only';
import { getCtx, canUse, canWrite, type Ctx } from './org';
export type Result = { error?: string; ok?: string };
export class UserError extends Error {}
/** Runs a mutation with auth, role, and plan gating. Errors are returned to the form, never thrown to the client. */
export async function guarded(mod: string | null, fn: (ctx: Ctx) => Promise<string | void>): Promise<Result> {
  try {
    const ctx = await getCtx();
    if (!canWrite(ctx)) throw new UserError('Your role is read-only. Ask an admin for member access.');
    if (mod && !canUse(ctx, mod)) throw new UserError('This module is not included in your current plan. Upgrade in Billing.');
    const msg = await fn(ctx);
    return { ok: msg || 'Saved.' };
  } catch (e) {
    if (e instanceof UserError) return { error: e.message };
    if (typeof e === 'object' && e && 'digest' in e && String((e as { digest: string }).digest).startsWith('NEXT_REDIRECT')) throw e;
    console.error('[action]', e);
    return { error: 'Something went wrong. Please try again.' };
  }
}
export const fail = (m: string): never => { throw new UserError(m); };
