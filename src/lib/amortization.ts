export interface JeLine { period: number; date: string; debit: string; credit: string; amount: number; memo: string }
const c = (n: number) => Math.round(n * 100);
const addMonths = (iso: string, m: number) => { const d = new Date(iso + 'T00:00:00Z'); d.setUTCMonth(d.getUTCMonth() + m); return d.toISOString().slice(0, 10); };

/** Level-payment loan amortization: returns two entries per period (interest + principal). Final period absorbs rounding. */
export function loanSchedule(principal: number, annualRatePct: number, periods: number, start: string, debitLiability: string, cash: string, interestAcct: string) {
  const r = annualRatePct / 100 / 12;
  const P = c(principal);
  const pay = r === 0 ? Math.round(P / periods) : Math.round((P * r) / (1 - Math.pow(1 + r, -periods)));
  let bal = P; const lines: JeLine[] = [];
  for (let i = 1; i <= periods; i++) {
    const interest = Math.round(bal * r);
    let princ = pay - interest;
    if (i === periods) princ = bal;                // clear remaining balance exactly
    bal -= princ;
    const date = addMonths(start, i);
    lines.push({ period: i, date, debit: interestAcct, credit: cash, amount: interest / 100, memo: `Interest, payment ${i}/${periods}` });
    lines.push({ period: i, date, debit: debitLiability, credit: cash, amount: princ / 100, memo: `Principal, payment ${i}/${periods}` });
  }
  return { payment: pay / 100, lines, endingBalance: bal / 100 };
}
/** Straight-line schedule for prepaid expenses / depreciation. */
export function straightLine(total: number, periods: number, start: string, debit: string, credit: string, label: string) {
  const T = c(total); const base = Math.floor(T / periods); let rem = T; const lines: JeLine[] = [];
  for (let i = 1; i <= periods; i++) {
    const amt = i === periods ? rem : base; rem -= amt;
    lines.push({ period: i, date: addMonths(start, i - 1), debit, credit, amount: amt / 100, memo: `${label} ${i}/${periods}` });
  }
  return { lines, total: T / 100 };
}
