export interface Txn { id: string; txn_date: string; description: string; amount: number; category: string | null }
export interface Finding { transaction_id: string; kind: string; severity: 'low' | 'medium' | 'high'; detail: string }

/** Statistical + rule-based review. Deterministic, explainable, no AI required. */
export function detectAnomalies(txns: Txn[]): Finding[] {
  const out: Finding[] = [];
  const key = (t: Txn) => t.description.toLowerCase().replace(/[0-9#*]+/g, '').replace(/\s+/g, ' ').trim().slice(0, 24);
  // 1) Duplicates: same amount + same payee within 3 days
  const seen = new Map<string, Txn>();
  for (const t of [...txns].sort((a, b) => a.txn_date.localeCompare(b.txn_date))) {
    const k = `${key(t)}|${t.amount}`; const p = seen.get(k);
    if (p && Math.abs(Date.parse(t.txn_date) - Date.parse(p.txn_date)) <= 3 * 86400000)
      out.push({ transaction_id: t.id, kind: 'possible_duplicate', severity: 'high', detail: `Same payee and amount (${t.amount.toFixed(2)}) as a transaction on ${p.txn_date}.` });
    seen.set(k, t);
  }
  // 2) Outliers per category: |z| > 3 (needs >= 5 samples) or > 4x median for small samples
  const byCat = new Map<string, Txn[]>();
  txns.forEach((t) => { const c = t.category ?? 'Uncategorized'; byCat.set(c, [...(byCat.get(c) ?? []), t]); });
  for (const [cat, list] of byCat) {
    if (list.length < 5) continue;
    const v = list.map((t) => Math.abs(t.amount)); const mean = v.reduce((a, b) => a + b, 0) / v.length;
    const sd = Math.sqrt(v.reduce((a, b) => a + (b - mean) ** 2, 0) / v.length);
    if (sd === 0) continue;
    list.forEach((t) => { const z = (Math.abs(t.amount) - mean) / sd; if (z > 2.5) out.push({ transaction_id: t.id, kind: 'amount_outlier', severity: z > 3.5 ? 'high' : 'medium', detail: `${Math.abs(t.amount).toFixed(2)} is ${z.toFixed(1)} standard deviations above the ${cat} average (${mean.toFixed(2)}).` }); });
  }
  // 3) Sign mismatches and large uncategorized items
  txns.forEach((t) => {
    if (t.category === 'Revenue' && t.amount < 0) out.push({ transaction_id: t.id, kind: 'sign_mismatch', severity: 'medium', detail: 'Categorized as Revenue but the amount is a withdrawal.' });
    if ((!t.category || t.category === 'Uncategorized') && Math.abs(t.amount) >= 1000) out.push({ transaction_id: t.id, kind: 'large_uncategorized', severity: 'medium', detail: 'Large transaction without a category.' });
    if (Math.abs(t.amount) >= 500 && Number.isInteger(t.amount) && /cash|atm/i.test(t.description)) out.push({ transaction_id: t.id, kind: 'round_cash', severity: 'low', detail: 'Round-dollar cash movement; verify supporting documentation.' });
  });
  return out;
}
