import { getCtx, canUse } from '@/lib/org';
import { listClients } from '@/lib/data';
import { PageHead, Stat, Table, Empty, Locked } from '@/components/app/Bits';
import { BarSeries, Donut } from '@/components/app/Charts';
import { pct } from '@/lib/format';
export const metadata = { title: 'Transaction Insights' };
export default async function Insights() {
  const ctx = await getCtx(); if (!canUse(ctx, 'insights')) return <Locked name="Transaction Insights" plan="Starter" />;
  const clients = await listClients(ctx);
  const { data } = await ctx.supabase.from('bb_transactions').select('client_id,txn_date,status,confidence,category,amount').eq('org_id', ctx.orgId).gte('txn_date', new Date(Date.now() - 365 * 86400000).toISOString().slice(0, 10)).limit(20000);
  const rows = data ?? [];
  if (!rows.length) return <><PageHead title="Transaction Insights" /><Empty title="No data yet" body="Import and categorize transactions to see how much the automation handled." /></>;
  const total = rows.length, auto = rows.filter((r) => r.status === 'auto_posted').length, rev = rows.filter((r) => r.status === 'needs_review').length;
  const conf = rows.filter((r) => r.confidence != null); const avg = conf.length ? conf.reduce((a, r) => a + Number(r.confidence), 0) / conf.length : 0;
  const m = new Map<string, { t: number; a: number }>(); rows.forEach((r) => { const k = r.txn_date.slice(0, 7); const o = m.get(k) ?? { t: 0, a: 0 }; o.t++; if (r.status === 'auto_posted') o.a++; m.set(k, o); });
  const series = [...m.entries()].sort().map(([name, v]) => ({ name, value: Math.round((v.a / v.t) * 100) }));
  const cat = new Map<string, number>(); rows.filter((r) => r.category && Number(r.amount) < 0).forEach((r) => cat.set(r.category!, (cat.get(r.category!) ?? 0) + Math.abs(Number(r.amount))));
  const mix = [...cat.entries()].sort((a, b) => b[1] - a[1]).slice(0, 7).map(([name, value]) => ({ name, value: Math.round(value) }));
  const per = clients.map((c) => { const r = rows.filter((x) => x.client_id === c.id); return { c, n: r.length, rate: r.length ? r.filter((x) => x.status === 'auto_posted').length / r.length : 0, review: r.filter((x) => x.status === 'needs_review').length }; }).filter((x) => x.n).sort((a, b) => a.rate - b.rate);
  return (
    <>
      <PageHead title="Transaction Insights" sub="How much of your clients’ books the automation handled over the last 12 months." />
      <div className="grid gap-4 grid-cols-2 lg:grid-cols-4"><Stat label="Transactions" value={total.toLocaleString()} /><Stat label="Auto-posted" value={pct(auto / total)} tone="good" /><Stat label="In review queue" value={pct(rev / total)} tone={rev ? 'warn' : undefined} /><Stat label="Avg confidence" value={conf.length ? avg.toFixed(2) : '—'} /></div>
      <div className="grid gap-6 lg:grid-cols-2 mt-6"><div className="card p-5"><h2 className="font-semibold text-[15px] mb-3">Auto-post rate by month (%)</h2><BarSeries data={series} /></div><div className="card p-5"><h2 className="font-semibold text-[15px] mb-3">Spend by category ($)</h2>{mix.length ? <Donut data={mix} /> : <p className="text-[14px] text-[#516f90] py-16 text-center">Categorize transactions to see the mix.</p>}</div></div>
      <h2 className="font-semibold text-[15px] mt-8 mb-3">By client (lowest automation first)</h2>
      <Table head={['Client', 'Transactions', 'Automation rate', 'In review']}>{per.map((p) => <tr key={p.c.id}><td className="td font-medium">{p.c.name}</td><td className="td">{p.n}</td><td className="td"><div className="flex items-center gap-2"><div className="h-2 w-28 rounded bg-[#e3eaf1]"><div className="h-2 rounded bg-[#00a4bd]" style={{ width: `${p.rate * 100}%` }} /></div>{pct(p.rate)}</div></td><td className="td">{p.review}</td></tr>)}</Table>
    </>
  );
}
