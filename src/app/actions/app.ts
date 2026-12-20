'use server';
import { revalidatePath } from 'next/cache';
import { z } from 'zod';
import { guarded, fail, type Result } from '@/lib/action';
import { aiCreditsLeft, spendCredits, notify, getCtx } from '@/lib/org';
import { ruleCategorize, AUTO_POST_THRESHOLD } from '@/lib/rules';
import { CATEGORIES } from '@/lib/categories';
import { aiCategorize, aiExplainAnomaly, aiConfigured } from '@/lib/ai';
import { parseStatementCsv, reconcile, cents } from '@/lib/recon';
import { loanSchedule, straightLine } from '@/lib/amortization';
import { detectAnomalies } from '@/lib/anomaly';
import { encrypt, decrypt } from '@/lib/vault';
import { monthKey } from '@/lib/format';
import { CLOSE_STEPS } from '@/lib/close';

const s = (fd: FormData, k: string) => String(fd.get(k) ?? '').trim();
const uuid = z.string().uuid('Invalid id');
const done = (p: string, m: string) => { revalidatePath(p); revalidatePath('/app'); return m; };
async function readCsv(fd: FormData): Promise<string> {
  const f = fd.get('file');
  if (f instanceof File && f.size > 0) { if (f.size > 5_000_000) fail('File is too large (5 MB max).'); return await f.text(); }
  return s(fd, 'text');
}

// ───────── Clients ─────────
export async function addClient(fd: FormData): Promise<Result> {
  return guarded('clients', async (ctx) => {
    const p = z.object({ name: z.string().min(2, 'Enter a client name').max(120), contact_email: z.string().email().optional().or(z.literal('')), industry: z.string().max(80).optional(), entity_type: z.string().max(40).optional() }).safeParse({ name: s(fd, 'name'), contact_email: s(fd, 'contact_email'), industry: s(fd, 'industry'), entity_type: s(fd, 'entity_type') });
    if (!p.success) return fail(p.error.issues[0].message);
    const { count } = await ctx.supabase.from('bb_clients').select('id', { count: 'exact', head: true }).eq('org_id', ctx.orgId).neq('status', 'archived');
    if ((count ?? 0) >= ctx.limits.maxClients) return fail(`Your ${ctx.limits.name} plan allows ${ctx.limits.maxClients} client entities. Upgrade in Billing to add more.`);
    const { error } = await ctx.supabase.from('bb_clients').insert({ org_id: ctx.orgId, ...p.data, contact_email: p.data.contact_email || null, status: 'onboarding' });
    if (error) return fail('Could not add the client.');
    return done('/app/clients', 'Client added.');
  });
}
export async function setClientStatus(fd: FormData): Promise<Result> {
  return guarded('clients', async (ctx) => {
    const st = z.enum(['onboarding', 'active', 'paused', 'archived']).parse(s(fd, 'status'));
    await ctx.supabase.from('bb_clients').update({ status: st }).eq('id', uuid.parse(s(fd, 'id'))).eq('org_id', ctx.orgId);
    return done('/app/clients', 'Status updated.');
  });
}
export async function deleteClient(fd: FormData): Promise<Result> {
  return guarded('clients', async (ctx) => {
    if (ctx.role === 'member') return fail('Only admins can delete clients.');
    await ctx.supabase.from('bb_clients').delete().eq('id', uuid.parse(s(fd, 'id'))).eq('org_id', ctx.orgId);
    return done('/app/clients', 'Client deleted.');
  });
}

// ───────── Connections (Smart Connect) ─────────
export async function addConnection(fd: FormData): Promise<Result> {
  return guarded('connections', async (ctx) => {
    const p = z.object({ client_id: uuid, institution: z.string().min(2).max(100), account_name: z.string().min(2).max(100), account_type: z.enum(['checking', 'savings', 'credit_card', 'line_of_credit', 'loan', 'money_market']), last4: z.string().regex(/^\d{0,4}$/, 'Last 4 must be digits'), balance: z.coerce.number().finite() }).safeParse({ client_id: s(fd, 'client_id'), institution: s(fd, 'institution'), account_name: s(fd, 'account_name'), account_type: s(fd, 'account_type'), last4: s(fd, 'last4'), balance: s(fd, 'balance') || '0' });
    if (!p.success) return fail(p.error.issues[0].message);
    const { error } = await ctx.supabase.from('bb_connections').insert({ org_id: ctx.orgId, ...p.data, last_synced_at: new Date().toISOString() });
    if (error) return fail('Could not add the account.');
    return done('/app/connections', 'Account added.');
  });
}
export async function updateConnection(fd: FormData): Promise<Result> {
  return guarded('connections', async (ctx) => {
    const st = z.enum(['connected', 'disconnected', 'attention']).parse(s(fd, 'status'));
    const upd: Record<string, unknown> = { status: st };
    if (st === 'attention' || st === 'disconnected') await notify(ctx, 'Account needs attention', `A connection was marked ${st}.`, '/app/connections');
    await ctx.supabase.from('bb_connections').update(upd).eq('id', uuid.parse(s(fd, 'id'))).eq('org_id', ctx.orgId);
    return done('/app/connections', 'Status updated.');
  });
}
export async function deleteConnection(fd: FormData): Promise<Result> {
  return guarded('connections', async (ctx) => { await ctx.supabase.from('bb_connections').delete().eq('id', uuid.parse(s(fd, 'id'))).eq('org_id', ctx.orgId); return done('/app/connections', 'Account removed.'); });
}

// ───────── Transactions ─────────
export async function addTransaction(fd: FormData): Promise<Result> {
  return guarded('transactions', async (ctx) => {
    const p = z.object({ client_id: uuid, txn_date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, 'Enter a valid date'), description: z.string().min(2).max(200), amount: z.coerce.number().finite().refine((n) => n !== 0, 'Amount cannot be zero') }).safeParse({ client_id: s(fd, 'client_id'), txn_date: s(fd, 'txn_date'), description: s(fd, 'description'), amount: s(fd, 'amount') });
    if (!p.success) return fail(p.error.issues[0].message);
    const cid = s(fd, 'connection_id');
    await ctx.supabase.from('bb_transactions').insert({ org_id: ctx.orgId, ...p.data, connection_id: cid || null, source: 'manual' });
    return done('/app/transactions', 'Transaction added.');
  });
}
export async function importTransactions(fd: FormData): Promise<Result> {
  return guarded('transactions', async (ctx) => {
    const client_id = uuid.parse(s(fd, 'client_id'));
    const rows = parseStatementCsv(await readCsv(fd));
    if (!rows.length) return fail('No valid rows found. Expected columns: date, description, amount.');
    if (rows.length > 5000) return fail('Import is limited to 5,000 rows at a time.');
    const dates = rows.map((r) => r.date).sort();
    const { data: ex } = await ctx.supabase.from('bb_transactions').select('txn_date,description,amount').eq('client_id', client_id).gte('txn_date', dates[0]).lte('txn_date', dates[dates.length - 1]).limit(10000);
    const seen = new Set((ex ?? []).map((t) => `${t.txn_date}|${t.description}|${cents(Number(t.amount))}`));
    const fresh = rows.filter((r) => { const k = `${r.date}|${r.description}|${cents(r.amount)}`; if (seen.has(k)) return false; seen.add(k); return true; });
    const cid = s(fd, 'connection_id') || null;
    for (let i = 0; i < fresh.length; i += 500) {
      const { error } = await ctx.supabase.from('bb_transactions').insert(fresh.slice(i, i + 500).map((r) => ({ org_id: ctx.orgId, client_id, connection_id: cid, txn_date: r.date, description: r.description.slice(0, 200), amount: r.amount, source: 'csv' })));
      if (error) return fail('Import failed part-way through. Please check the file and retry.');
    }
    return done('/app/transactions', `Imported ${fresh.length} transactions${rows.length - fresh.length ? `, skipped ${rows.length - fresh.length} duplicates` : ''}.`);
  });
}

type Pending = { id: string; description: string; amount: number; client_id: string };
export async function categorize(fd: FormData): Promise<Result> {
  return guarded('transactions', async (ctx) => {
    const client_id = uuid.parse(s(fd, 'client_id'));
    const { data } = await ctx.supabase.from('bb_transactions').select('id,description,amount,client_id').eq('client_id', client_id).eq('status', 'uncategorized').order('txn_date', { ascending: false }).limit(300);
    const todo = (data ?? []).map((t) => ({ ...t, amount: Number(t.amount) })) as Pending[];
    if (!todo.length) return 'Nothing to categorize. All transactions already have a status.';
    let auto = 0, review = 0, viaAi = 0; const needAi: Pending[] = [];
    const updates: Array<{ id: string; patch: Record<string, unknown> }> = [];
    for (const t of todo) {
      const r = ruleCategorize(t.description, t.amount);
      if (r.confidence >= AUTO_POST_THRESHOLD) { updates.push({ id: t.id, patch: { category: r.category, ai_category: r.category, confidence: r.confidence, reasoning: r.reasoning, status: 'auto_posted', source: 'rules' } }); auto++; }
      else needAi.push(t);
    }
    let aiNote = '';
    const left = await aiCreditsLeft(ctx);
    const aiSet = new Map<string, { category: string; confidence: number; reasoning: string }>();
    if (needAi.length && aiConfigured() && left > 0) {
      const batch = needAi.slice(0, left);
      if (needAi.length > batch.length) aiNote = ` ${needAi.length - batch.length} items were not sent to AI because your monthly AI credits ran out.`;
      const { data: c } = await ctx.supabase.from('bb_clients').select('name,industry').eq('id', client_id).maybeSingle();
      for (let i = 0; i < batch.length; i += 25) {
        const chunk = batch.slice(i, i + 25);
        try {
          const res = await aiCategorize(chunk.map((t) => ({ id: t.id, description: t.description, amount: t.amount })), c ? `${c.name}${c.industry ? `, ${c.industry}` : ''}` : undefined);
          res.forEach((r) => aiSet.set(r.id, r)); viaAi += chunk.length;
          await spendCredits(ctx, 'ai_categorize', chunk.length);
        } catch (e) { console.error('[ai]', e); aiNote = ' The AI service did not respond for some items; they were queued for manual review.'; }
      }
    } else if (needAi.length && !aiConfigured()) aiNote = ' AI is not configured on this server (GEMINI_API_KEY), so unresolved items were queued for review.';
    else if (needAi.length && left <= 0) aiNote = ' No AI credits remain this month, so unresolved items were queued for review.';
    for (const t of needAi) {
      const a = aiSet.get(t.id); const r = ruleCategorize(t.description, t.amount);
      if (a && a.category !== 'Uncategorized' && a.confidence >= AUTO_POST_THRESHOLD) { updates.push({ id: t.id, patch: { category: a.category, ai_category: a.category, confidence: a.confidence, reasoning: a.reasoning, status: 'auto_posted', source: 'ai' } }); auto++; }
      else { const sug = a ?? r; updates.push({ id: t.id, patch: { ai_category: sug.category, confidence: sug.confidence, reasoning: sug.reasoning, status: 'needs_review', source: a ? 'ai' : 'rules' } }); review++; }
    }
    for (let i = 0; i < updates.length; i += 20) await Promise.all(updates.slice(i, i + 20).map((u) => ctx.supabase.from('bb_transactions').update(u.patch).eq('id', u.id).eq('org_id', ctx.orgId)));
    if (review) await notify(ctx, `${review} transactions need review`, 'Open the review queue in Transaction Manager.', '/app/transactions?status=needs_review');
    return done('/app/transactions', `Processed ${todo.length}: ${auto} auto-posted, ${review} sent to review (${viaAi} analysed by AI).${aiNote}`);
  });
}
export async function reviewTransaction(fd: FormData): Promise<Result> {
  return guarded('transactions', async (ctx) => {
    const id = uuid.parse(s(fd, 'id')); const action = z.enum(['approve', 'reject']).parse(s(fd, 'action'));
    if (action === 'reject') { await ctx.supabase.from('bb_transactions').update({ status: 'rejected' }).eq('id', id).eq('org_id', ctx.orgId); return done('/app/transactions', 'Rejected.'); }
    const cat = s(fd, 'category');
    if (!(CATEGORIES as readonly string[]).includes(cat) || cat === 'Uncategorized') return fail('Choose a category to approve.');
    await ctx.supabase.from('bb_transactions').update({ category: cat, status: 'approved' }).eq('id', id).eq('org_id', ctx.orgId);
    return done('/app/transactions', 'Approved.');
  });
}
export async function bulkApprove(fd: FormData): Promise<Result> {
  return guarded('transactions', async (ctx) => {
    const { data } = await ctx.supabase.from('bb_transactions').select('id,ai_category').eq('org_id', ctx.orgId).eq('status', 'needs_review').gte('confidence', 0.7).neq('ai_category', 'Uncategorized').limit(500);
    const rows = data ?? [];
    await Promise.all(rows.map((r) => ctx.supabase.from('bb_transactions').update({ category: r.ai_category, status: 'approved' }).eq('id', r.id).eq('org_id', ctx.orgId)));
    void fd; return done('/app/transactions', `Approved ${rows.length} suggestions (confidence ≥ 70%).`);
  });
}
export async function deleteTransaction(fd: FormData): Promise<Result> {
  return guarded('transactions', async (ctx) => { await ctx.supabase.from('bb_transactions').delete().eq('id', uuid.parse(s(fd, 'id'))).eq('org_id', ctx.orgId); return done('/app/transactions', 'Deleted.'); });
}

// ───────── Auto Bank Rec ─────────
export async function runReconciliation(fd: FormData): Promise<Result> {
  return guarded('bank-rec', async (ctx) => {
    const client_id = uuid.parse(s(fd, 'client_id'));
    const stmt = parseStatementCsv(await readCsv(fd));
    if (!stmt.length) return fail('No valid statement rows found. Expected columns: date, description, amount.');
    const dates = stmt.map((r) => r.date).sort(); const connId = s(fd, 'connection_id') || null;
    let q = ctx.supabase.from('bb_transactions').select('id,txn_date,description,amount').eq('client_id', client_id).gte('txn_date', dates[0]).lte('txn_date', dates[dates.length - 1]).neq('status', 'rejected').limit(10000);
    if (connId) q = q.eq('connection_id', connId);
    const { data } = await q;
    const ledger = (data ?? []).map((t) => ({ id: t.id as string, date: t.txn_date as string, description: t.description as string, amount: Number(t.amount) }));
    const r = reconcile(stmt, ledger);
    const status = cents(r.variance) === 0 && !r.unmatchedStmt.length && !r.unmatchedLedger.length ? 'balanced' : 'open';
    const { error } = await ctx.supabase.from('bb_reconciliations').insert({ org_id: ctx.orgId, client_id, connection_id: connId, period_end: dates[dates.length - 1], statement_balance: r.stmtTotal, ledger_balance: r.ledgerTotal, variance: r.variance, matched_count: r.matched.length, unmatched_statement: r.unmatchedStmt, unmatched_ledger: r.unmatchedLedger, status });
    if (error) return fail('Could not save the reconciliation.');
    return done('/app/bank-rec', `Matched ${r.matched.length} of ${stmt.length} statement lines. Variance: $${r.variance.toFixed(2)}.`);
  });
}
export async function resolveReconciliation(fd: FormData): Promise<Result> {
  return guarded('bank-rec', async (ctx) => { await ctx.supabase.from('bb_reconciliations').update({ status: 'resolved' }).eq('id', uuid.parse(s(fd, 'id'))).eq('org_id', ctx.orgId); return done('/app/bank-rec', 'Marked resolved.'); });
}

// ───────── Documents ─────────
const ALLOWED = new Set(['application/pdf', 'image/png', 'image/jpeg', 'text/csv', 'text/plain', 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet', 'application/vnd.openxmlformats-officedocument.wordprocessingml.document', 'application/vnd.ms-excel']);
export async function uploadDocument(fd: FormData): Promise<Result> {
  return guarded('documents', async (ctx) => {
    const f = fd.get('file');
    if (!(f instanceof File) || f.size === 0) return fail('Choose a file to upload.');
    if (f.size > 10 * 1024 * 1024) return fail('Files must be 10 MB or smaller.');
    if (!ALLOWED.has(f.type)) return fail('Unsupported file type. Upload PDF, image, CSV, Excel, Word or text files.');
    const safe = f.name.replace(/[^\w.\-]+/g, '_').slice(-120);
    const path = `${ctx.orgId}/${crypto.randomUUID()}-${safe}`;
    const up = await ctx.supabase.storage.from('bb-documents').upload(path, f, { contentType: f.type });
    if (up.error) return fail('Upload failed. Make sure the "documents" storage bucket exists (see README).');
    const { error } = await ctx.supabase.from('bb_documents').insert({ org_id: ctx.orgId, client_id: s(fd, 'client_id') || null, name: f.name, folder: s(fd, 'folder') || 'General', storage_path: path, size_bytes: f.size, mime_type: f.type, uploaded_by: ctx.user.id });
    if (error) { await ctx.supabase.storage.from('bb-documents').remove([path]); return fail('Could not save the document record.'); }
    return done('/app/documents', 'Uploaded.');
  });
}
export async function deleteDocument(fd: FormData): Promise<Result> {
  return guarded('documents', async (ctx) => {
    const id = uuid.parse(s(fd, 'id'));
    const { data } = await ctx.supabase.from('bb_documents').select('storage_path').eq('id', id).eq('org_id', ctx.orgId).maybeSingle();
    if (data) await ctx.supabase.storage.from('bb-documents').remove([data.storage_path]);
    await ctx.supabase.from('bb_documents').delete().eq('id', id).eq('org_id', ctx.orgId);
    return done('/app/documents', 'Deleted.');
  });
}

// ───────── Work ─────────
export async function addTask(fd: FormData): Promise<Result> {
  return guarded('work', async (ctx) => {
    const p = z.object({ title: z.string().min(2, 'Enter a task title').max(200), priority: z.enum(['low', 'normal', 'high']), due_date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/).optional().or(z.literal('')), recurring: z.enum(['weekly', 'monthly', 'quarterly']).optional().or(z.literal('')) }).safeParse({ title: s(fd, 'title'), priority: s(fd, 'priority') || 'normal', due_date: s(fd, 'due_date'), recurring: s(fd, 'recurring') });
    if (!p.success) return fail(p.error.issues[0].message);
    await ctx.supabase.from('bb_tasks').insert({ org_id: ctx.orgId, title: p.data.title, priority: p.data.priority, due_date: p.data.due_date || null, recurring: p.data.recurring || null, client_id: s(fd, 'client_id') || null, project: s(fd, 'project') || null, assignee_id: s(fd, 'assignee_id') || null, created_by: ctx.user.id });
    return done('/app/work', 'Task created.');
  });
}
const addPeriod = (iso: string, r: string) => { const d = new Date(iso + 'T00:00:00Z'); if (r === 'weekly') d.setUTCDate(d.getUTCDate() + 7); else d.setUTCMonth(d.getUTCMonth() + (r === 'monthly' ? 1 : 3)); return d.toISOString().slice(0, 10); };
export async function setTaskStatus(fd: FormData): Promise<Result> {
  return guarded('work', async (ctx) => {
    const id = uuid.parse(s(fd, 'id')); const st = z.enum(['todo', 'in_progress', 'blocked', 'done']).parse(s(fd, 'status'));
    const { data: t } = await ctx.supabase.from('bb_tasks').select('*').eq('id', id).eq('org_id', ctx.orgId).maybeSingle();
    await ctx.supabase.from('bb_tasks').update({ status: st }).eq('id', id).eq('org_id', ctx.orgId);
    // Recurring tasks respawn when completed
    if (t && st === 'done' && t.status !== 'done' && t.recurring) {
      await ctx.supabase.from('bb_tasks').insert({ org_id: ctx.orgId, client_id: t.client_id, project: t.project, title: t.title, description: t.description, priority: t.priority, recurring: t.recurring, assignee_id: t.assignee_id, created_by: t.created_by, due_date: addPeriod(t.due_date ?? new Date().toISOString().slice(0, 10), t.recurring) });
    }
    return done('/app/work', 'Updated.');
  });
}
export async function deleteTask(fd: FormData): Promise<Result> {
  return guarded('work', async (ctx) => { await ctx.supabase.from('bb_tasks').delete().eq('id', uuid.parse(s(fd, 'id'))).eq('org_id', ctx.orgId); return done('/app/work', 'Deleted.'); });
}

// ───────── Password Manager ─────────
export async function addCredential(fd: FormData): Promise<Result> {
  return guarded('passwords', async (ctx) => {
    const p = z.object({ label: z.string().min(2).max(120), secret: z.string().min(1, 'Enter the password').max(500) }).safeParse({ label: s(fd, 'label'), secret: String(fd.get('secret') ?? '') });
    if (!p.success) return fail(p.error.issues[0].message);
    let enc: string; try { enc = encrypt(p.data.secret); } catch (e) { return fail(`Vault encryption is unavailable: ${e instanceof Error ? e.message : 'check VAULT_ENCRYPTION_KEY'}`); }
    await ctx.supabase.from('bb_credentials').insert({ org_id: ctx.orgId, client_id: s(fd, 'client_id') || null, label: p.data.label, url: s(fd, 'url') || null, username: s(fd, 'username') || null, secret_enc: enc, notes: s(fd, 'notes') || null });
    return done('/app/passwords', 'Saved to the vault.');
  });
}
export async function revealCredential(id: string): Promise<{ value?: string; error?: string }> {
  try {
    const ctx = await getCtx();
    if (!ctx.limits.modules.includes('passwords')) return { error: 'Not available on your plan.' };
    if (ctx.role === 'viewer') return { error: 'Viewers cannot reveal secrets.' };
    const { data } = await ctx.supabase.from('bb_credentials').select('secret_enc').eq('id', uuid.parse(id)).eq('org_id', ctx.orgId).maybeSingle();
    if (!data) return { error: 'Not found.' };
    return { value: decrypt(data.secret_enc) };
  } catch { return { error: 'Could not decrypt this entry.' }; }
}
export async function deleteCredential(fd: FormData): Promise<Result> {
  return guarded('passwords', async (ctx) => { await ctx.supabase.from('bb_credentials').delete().eq('id', uuid.parse(s(fd, 'id'))).eq('org_id', ctx.orgId); return done('/app/passwords', 'Deleted.'); });
}

// ───────── Activity Hub ─────────
export async function postMessage(fd: FormData): Promise<Result> {
  return guarded('activity', async (ctx) => {
    const body = z.string().min(1, 'Write a message').max(3000).safeParse(s(fd, 'body'));
    if (!body.success) return fail(body.error.issues[0].message);
    const kind = s(fd, 'kind') === 'request' ? 'request' : 'message';
    await ctx.supabase.from('bb_activity').insert({ org_id: ctx.orgId, client_id: s(fd, 'client_id') || null, parent_id: s(fd, 'parent_id') || null, kind, body: body.data, author_id: ctx.user.id, author_name: ctx.fullName });
    return done('/app/activity', 'Posted.');
  });
}
export async function toggleResolved(fd: FormData): Promise<Result> {
  return guarded('activity', async (ctx) => { await ctx.supabase.from('bb_activity').update({ resolved: s(fd, 'resolved') === 'true' }).eq('id', uuid.parse(s(fd, 'id'))).eq('org_id', ctx.orgId); return done('/app/activity', 'Updated.'); });
}

// ───────── Bot Review ─────────
export async function runReview(fd: FormData): Promise<Result> {
  return guarded('bot-review', async (ctx) => {
    const client_id = uuid.parse(s(fd, 'client_id'));
    const { data } = await ctx.supabase.from('bb_transactions').select('id,txn_date,description,amount,category').eq('client_id', client_id).neq('status', 'rejected').limit(5000);
    const findings = detectAnomalies((data ?? []).map((t) => ({ ...t, amount: Number(t.amount) })));
    // keep human decisions: only replace OPEN flags, never re-open dismissed/resolved ones for the same transaction+kind
    const { data: old } = await ctx.supabase.from('bb_anomalies').select('transaction_id,kind,status').eq('client_id', client_id);
    const decided = new Set((old ?? []).filter((o) => o.status !== 'open').map((o) => `${o.transaction_id}|${o.kind}`));
    await ctx.supabase.from('bb_anomalies').delete().eq('client_id', client_id).eq('status', 'open');
    const fresh = findings.filter((f) => !decided.has(`${f.transaction_id}|${f.kind}`));
    if (fresh.length) await ctx.supabase.from('bb_anomalies').insert(fresh.map((f) => ({ ...f, org_id: ctx.orgId, client_id })));
    const high = fresh.filter((f) => f.severity === 'high').length;
    if (high) await notify(ctx, `Bot Review found ${high} high-severity flag${high > 1 ? 's' : ''}`, undefined, '/app/bot-review');
    return done('/app/bot-review', `Scanned ${data?.length ?? 0} transactions: ${fresh.length} open flags.`);
  });
}
export async function setAnomaly(fd: FormData): Promise<Result> {
  return guarded('bot-review', async (ctx) => { await ctx.supabase.from('bb_anomalies').update({ status: z.enum(['dismissed', 'resolved', 'open']).parse(s(fd, 'status')) }).eq('id', uuid.parse(s(fd, 'id'))).eq('org_id', ctx.orgId); return done('/app/bot-review', 'Updated.'); });
}
export async function explainAnomaly(id: string): Promise<{ text?: string; error?: string }> {
  try {
    const ctx = await getCtx();
    if (ctx.role === 'viewer' || !ctx.limits.modules.includes('bot-review')) return { error: 'Not available.' };
    if (!aiConfigured()) return { error: 'AI is not configured on this server (GEMINI_API_KEY).' };
    if ((await aiCreditsLeft(ctx)) < 1) return { error: 'No AI credits left this month.' };
    const { data } = await ctx.supabase.from('bb_anomalies').select('kind,detail,transactions:bb_transactions(description,amount,category)').eq('id', uuid.parse(id)).eq('org_id', ctx.orgId).maybeSingle();
    if (!data) return { error: 'Not found.' };
    const t = data.transactions as unknown as { description: string; amount: number; category: string | null } | null;
    const r = await aiExplainAnomaly({ kind: data.kind, detail: data.detail, description: t?.description ?? '', amount: Number(t?.amount ?? 0), category: t?.category ?? null });
    await spendCredits(ctx, 'ai_review', 1);
    return { text: `${r.summary} Next step: ${r.suggested_action}` };
  } catch (e) { console.error('[ai]', e); return { error: 'The AI service did not respond. Try again shortly.' }; }
}

// ───────── JE Automation ─────────
export async function createSchedule(fd: FormData): Promise<Result> {
  return guarded('je', async (ctx) => {
    const p = z.object({ kind: z.enum(['loan', 'prepaid', 'depreciation']), name: z.string().min(2).max(120), principal: z.coerce.number().positive('Amount must be positive').max(1e10), annual_rate: z.coerce.number().min(0).max(100), periods: z.coerce.number().int().min(1).max(480), start_date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, 'Enter a start date'), debit_account: z.string().min(2).max(80), credit_account: z.string().min(2).max(80) })
      .safeParse({ kind: s(fd, 'kind'), name: s(fd, 'name'), principal: s(fd, 'principal'), annual_rate: s(fd, 'annual_rate') || '0', periods: s(fd, 'periods'), start_date: s(fd, 'start_date'), debit_account: s(fd, 'debit_account'), credit_account: s(fd, 'credit_account') });
    if (!p.success) return fail(p.error.issues[0].message);
    const d = p.data;
    const entries = d.kind === 'loan' ? loanSchedule(d.principal, d.annual_rate, d.periods, d.start_date, d.debit_account, d.credit_account, 'Interest expense').lines : straightLine(d.principal, d.periods, d.start_date, d.debit_account, d.credit_account, d.name).lines;
    await ctx.supabase.from('bb_journal_schedules').insert({ org_id: ctx.orgId, client_id: s(fd, 'client_id') || null, ...d, entries });
    return done('/app/je', `Schedule created with ${entries.length} entries.`);
  });
}
export async function postSchedule(fd: FormData): Promise<Result> {
  return guarded('je', async (ctx) => { await ctx.supabase.from('bb_journal_schedules').update({ status: 'posted' }).eq('id', uuid.parse(s(fd, 'id'))).eq('org_id', ctx.orgId); return done('/app/je', 'Marked as posted.'); });
}
export async function deleteSchedule(fd: FormData): Promise<Result> {
  return guarded('je', async (ctx) => { await ctx.supabase.from('bb_journal_schedules').delete().eq('id', uuid.parse(s(fd, 'id'))).eq('org_id', ctx.orgId); return done('/app/je', 'Deleted.'); });
}

// ───────── Close Tracker ─────────
export async function toggleCloseItem(fd: FormData): Promise<Result> {
  return guarded('close', async (ctx) => {
    const done_ = s(fd, 'done') === 'true';
    await ctx.supabase.from('bb_close_items').update({ done: done_, done_at: done_ ? new Date().toISOString() : null }).eq('id', uuid.parse(s(fd, 'id'))).eq('org_id', ctx.orgId);
    return done('/app/close', 'Updated.');
  });
}
export async function initClose(fd: FormData): Promise<Result> {
  return guarded('close', async (ctx) => {
    const period = z.string().regex(/^\d{4}-\d{2}$/).default(monthKey()).parse(s(fd, 'period') || monthKey());
    const { data: cl } = await ctx.supabase.from('bb_clients').select('id').eq('org_id', ctx.orgId).in('status', ['active', 'onboarding']);
    const rows = (cl ?? []).flatMap((c) => CLOSE_STEPS.map((step) => ({ org_id: ctx.orgId, client_id: c.id, period, step })));
    if (rows.length) await ctx.supabase.from('bb_close_items').upsert(rows, { onConflict: 'client_id,period,step', ignoreDuplicates: true });
    return done('/app/close', `Close checklist ready for ${rows.length / CLOSE_STEPS.length} clients.`);
  });
}

// ───────── Onboarding ─────────
export async function toggleStep(fd: FormData): Promise<Result> {
  return guarded('onboarding', async (ctx) => {
    await ctx.supabase.from('bb_onboarding_steps').upsert({ org_id: ctx.orgId, step_key: z.string().max(40).parse(s(fd, 'key')), done: s(fd, 'done') === 'true' });
    return done('/app/onboarding', 'Updated.');
  });
}

// ───────── Team, settings, notifications ─────────
export async function inviteMember(fd: FormData): Promise<Result> {
  return guarded(null, async (ctx) => {
    if (ctx.role !== 'owner' && ctx.role !== 'admin') return fail('Only owners and admins can invite people.');
    const p = z.object({ email: z.string().email('Enter a valid email'), role: z.enum(['admin', 'member', 'viewer']) }).safeParse({ email: s(fd, 'email').toLowerCase(), role: s(fd, 'role') });
    if (!p.success) return fail(p.error.issues[0].message);
    const { error } = await ctx.supabase.from('bb_org_invites').insert({ org_id: ctx.orgId, ...p.data });
    if (error) return fail('Could not create the invite.');
    return done('/app/team', `Invite saved. Ask ${p.data.email} to sign up with that address to join your firm.`);
  });
}
export async function removeMember(fd: FormData): Promise<Result> {
  return guarded(null, async (ctx) => {
    if (ctx.role !== 'owner' && ctx.role !== 'admin') return fail('Only owners and admins can remove people.');
    const uid = uuid.parse(s(fd, 'user_id')); if (uid === ctx.user.id) return fail('You cannot remove yourself.');
    const { data: t } = await ctx.supabase.from('bb_org_members').select('role').eq('org_id', ctx.orgId).eq('user_id', uid).maybeSingle();
    if (t?.role === 'owner') return fail('The owner cannot be removed.');
    await ctx.supabase.from('bb_org_members').delete().eq('org_id', ctx.orgId).eq('user_id', uid);
    return done('/app/team', 'Member removed.');
  });
}
export async function changeRole(fd: FormData): Promise<Result> {
  return guarded(null, async (ctx) => {
    if (ctx.role !== 'owner' && ctx.role !== 'admin') return fail('Only owners and admins can change roles.');
    const uid = uuid.parse(s(fd, 'user_id')); const role = z.enum(['admin', 'member', 'viewer']).parse(s(fd, 'role'));
    const { data: t } = await ctx.supabase.from('bb_org_members').select('role').eq('org_id', ctx.orgId).eq('user_id', uid).maybeSingle();
    if (t?.role === 'owner') return fail('The owner’s role cannot be changed.');
    await ctx.supabase.from('bb_org_members').update({ role }).eq('org_id', ctx.orgId).eq('user_id', uid);
    return done('/app/team', 'Role updated.');
  });
}
export async function revokeInvite(fd: FormData): Promise<Result> {
  return guarded(null, async (ctx) => { await ctx.supabase.from('bb_org_invites').delete().eq('id', uuid.parse(s(fd, 'id'))).eq('org_id', ctx.orgId); return done('/app/team', 'Invite revoked.'); });
}
export async function updateOrg(fd: FormData): Promise<Result> {
  return guarded(null, async (ctx) => {
    if (ctx.role !== 'owner' && ctx.role !== 'admin') return fail('Only owners and admins can rename the firm.');
    const n = z.string().min(2, 'Enter a firm name').max(120).safeParse(s(fd, 'name')); if (!n.success) return fail(n.error.issues[0].message);
    await ctx.supabase.from('bb_organizations').update({ name: n.data }).eq('id', ctx.orgId);
    revalidatePath('/app', 'layout'); return 'Firm name updated.';
  });
}
export async function updateProfile(fd: FormData): Promise<Result> {
  return guarded(null, async (ctx) => {
    const n = z.string().min(2, 'Enter your name').max(120).safeParse(s(fd, 'full_name')); if (!n.success) return fail(n.error.issues[0].message);
    await ctx.supabase.rpc('bb_set_my_name', { n: n.data });
    revalidatePath('/app', 'layout'); return 'Profile updated.';
  });
}
export async function changePassword(fd: FormData): Promise<Result> {
  return guarded(null, async (ctx) => {
    const p = z.string().min(8, 'Password must be at least 8 characters').safeParse(String(fd.get('password') ?? '')); if (!p.success) return fail(p.error.issues[0].message);
    const { error } = await ctx.supabase.auth.updateUser({ password: p.data });
    if (error) return fail(error.message); return 'Password changed.';
  });
}
export async function markNotifications(fd: FormData): Promise<Result> {
  return guarded(null, async (ctx) => {
    const id = s(fd, 'id');
    let q = ctx.supabase.from('bb_notifications').update({ read: true }).eq('org_id', ctx.orgId).eq('read', false);
    if (id) q = q.eq('id', uuid.parse(id));
    await q; revalidatePath('/app', 'layout'); return 'Marked as read.';
  });
}
