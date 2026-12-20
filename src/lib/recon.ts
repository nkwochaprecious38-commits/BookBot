// Deterministic bank-reconciliation matching. All arithmetic in integer cents to avoid float drift.
export interface StmtLine { date: string; description: string; amount: number }
export interface LedgerLine { id: string; date: string; description: string; amount: number }
export const cents = (n: number) => Math.round(n * 100);
const dayDiff = (a: string, b: string) => Math.abs((Date.parse(a) - Date.parse(b)) / 86400000);

export function reconcile(stmt: StmtLine[], ledger: LedgerLine[], windowDays = 5) {
  const usedL = new Set<string>();
  const matched: Array<{ stmt: StmtLine; ledgerId: string }> = [];
  const unmatchedStmt: StmtLine[] = [];
  for (const s of stmt) {
    let best: LedgerLine | null = null; let bestD = Infinity;
    for (const l of ledger) {
      if (usedL.has(l.id) || cents(l.amount) !== cents(s.amount)) continue;
      const d = dayDiff(l.date, s.date);
      if (d <= windowDays && d < bestD) { best = l; bestD = d; }
    }
    if (best) { usedL.add(best.id); matched.push({ stmt: s, ledgerId: best.id }); } else unmatchedStmt.push(s);
  }
  const unmatchedLedger = ledger.filter((l) => !usedL.has(l.id));
  const stmtSum = stmt.reduce((a, s) => a + cents(s.amount), 0);
  const ledSum = ledger.reduce((a, l) => a + cents(l.amount), 0);
  return { matched, unmatchedStmt, unmatchedLedger, variance: (stmtSum - ledSum) / 100, stmtTotal: stmtSum / 100, ledgerTotal: ledSum / 100 };
}

/** Parses simple CSV statements: date,description,amount  (header optional, quoted fields supported). */
export function parseStatementCsv(text: string): StmtLine[] {
  const rows = text.split(/\r?\n/).map((r) => r.trim()).filter(Boolean);
  const out: StmtLine[] = [];
  for (const row of rows) {
    const cols: string[] = []; let cur = ''; let q = false;
    for (const ch of row) { if (ch === '"') q = !q; else if (ch === ',' && !q) { cols.push(cur); cur = ''; } else cur += ch; }
    cols.push(cur);
    if (cols.length < 3) continue;
    const amt = Number(cols[cols.length - 1].replace(/[$,\s]/g, '').replace(/^\((.*)\)$/, '-$1'));
    const d = new Date(cols[0]);
    if (Number.isNaN(amt) || Number.isNaN(d.getTime())) continue; // skips header
    out.push({ date: d.toISOString().slice(0, 10), description: cols.slice(1, -1).join(',').trim(), amount: amt });
  }
  return out;
}
