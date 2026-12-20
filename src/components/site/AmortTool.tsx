'use client';
import { useMemo, useState } from 'react';
import { loanSchedule, straightLine } from '@/lib/amortization';
import { money } from '@/lib/format';
export default function AmortTool() {
  const [kind, setKind] = useState<'loan' | 'sl'>('loan');
  const [amt, setAmt] = useState(25000); const [rate, setRate] = useState(6.5); const [n, setN] = useState(36);
  const out = useMemo(() => {
    if (!(amt > 0) || !(n >= 1) || n > 480) return null;
    const start = new Date().toISOString().slice(0, 10);
    return kind === 'loan' ? loanSchedule(amt, rate, n, start, 'Loan payable', 'Cash', 'Interest expense') : { ...straightLine(amt, n, start, 'Expense', 'Asset', 'Straight-line'), payment: undefined, endingBalance: 0 };
  }, [kind, amt, rate, n]);
  const csv = () => out && URL.createObjectURL(new Blob(['period,date,debit,credit,amount,memo\n' + out.lines.map((l) => [l.period, l.date, l.debit, l.credit, l.amount.toFixed(2), `"${l.memo}"`].join(',')).join('\n')], { type: 'text/csv' }));
  return (
    <div className="font-ui space-y-8">
      <div className="grid gap-4 sm:grid-cols-4">
        <label className="text-[14px]">Type<select className="input mt-1" value={kind} onChange={(e) => setKind(e.target.value as 'loan' | 'sl')}><option value="loan">Loan (level payment)</option><option value="sl">Straight-line (prepaid / depreciation)</option></select></label>
        <label className="text-[14px]">Amount ($)<input className="input mt-1" type="number" min={1} value={amt} onChange={(e) => setAmt(Number(e.target.value))} /></label>
        <label className="text-[14px]">Annual rate (%)<input className="input mt-1" type="number" step="0.01" min={0} disabled={kind === 'sl'} value={rate} onChange={(e) => setRate(Number(e.target.value))} /></label>
        <label className="text-[14px]">Periods (months)<input className="input mt-1" type="number" min={1} max={480} value={n} onChange={(e) => setN(Number(e.target.value))} /></label>
      </div>
      {!out ? <p className="text-[#b42318]">Enter a positive amount and 1–480 periods.</p> : (<>
        <div className="flex flex-wrap items-center gap-6 bg-slate-soft p-5">{out.payment !== undefined && <p>Monthly payment: <b>{money(out.payment)}</b></p>}<p>Total entries: <b>{out.lines.length}</b></p><a className="abtn ml-auto" href={csv() ?? undefined} download="schedule.csv">Download CSV</a></div>
        <div className="max-h-[420px] overflow-auto border border-[#e3eaf1]"><table className="w-full"><thead><tr>{['#', 'Date', 'Debit', 'Credit', 'Amount'].map((h) => <th key={h} className="th sticky top-0">{h}</th>)}</tr></thead><tbody>{out.lines.map((l, i) => <tr key={i}><td className="td">{l.period}</td><td className="td">{l.date}</td><td className="td">{l.debit}</td><td className="td">{l.credit}</td><td className="td tabular-nums">{money(l.amount)}</td></tr>)}</tbody></table></div></>)}
    </div>
  );
}
