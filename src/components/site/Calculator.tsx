'use client';
import { useState } from 'react';
import { PLANS } from '@/lib/plans';

const fmt = (n: number) => n.toLocaleString('en-US', { style: 'currency', currency: 'USD', maximumFractionDigits: 0 });
export default function Calculator() {
  const [rate, setRate] = useState(40);
  const [clients, setClients] = useState(25);
  const [txns, setTxns] = useState(500);
  const [mins, setMins] = useState(1.5);
  const AUTO = 0.85;
  const planFor = clients > 40 ? PLANS[2] : clients > 10 ? PLANS[1] : PLANS[0];
  const hoursPerClient = (txns * mins * AUTO) / 60;
  const totalHours = hoursPerClient * clients;
  const gross = totalHours * rate;
  const cost = clients * planFor.price;
  const net = gross - cost;
  const Slider = ({ label, v, set, min, max, step = 1, suffix = '' }: { label: string; v: number; set: (n: number) => void; min: number; max: number; step?: number; suffix?: string }) => (
    <label className="block"><span className="font-ui text-[15px] text-[#33475b]">{label}: <b>{v}{suffix}</b></span>
      <input type="range" min={min} max={max} step={step} value={v} onChange={(e) => set(Number(e.target.value))} className="w-full accent-[#00a4bd] mt-2" aria-label={label} /></label>
  );
  return (
    <div id="calculator" className="grid gap-10 lg:grid-cols-2">
      <div className="space-y-6 font-ui">
        <label className="block"><span className="text-[15px] text-[#33475b]">Hourly bookkeeper rate</span>
          <div className="mt-2 flex items-center gap-2"><span>$</span><input type="number" min={1} value={rate} onChange={(e) => setRate(Math.max(1, Number(e.target.value)))} className="input !w-28" aria-label="Hourly rate" /><span>/hr</span></div></label>
        <Slider label="Client entities (1 license = 1 client)" v={clients} set={setClients} min={1} max={100} />
        <Slider label="Monthly transactions per client" v={txns} set={setTxns} min={50} max={3000} step={50} />
        <Slider label="Manual minutes per transaction" v={mins} set={setMins} min={0.5} max={5} step={0.5} />
        <p className="text-[13px] text-[#6b7f94]">BookBot assumes ~{Math.round(AUTO * 100)}% of transactions are handled by automation.</p>
      </div>
      <div className="bg-slate-soft p-8 font-ui">
        <p className="text-[14px] text-[#516f90]">Human time reclaimed (per client / month)</p>
        <p className="font-display text-[3rem] leading-none text-[#222]">{hoursPerClient.toFixed(1)} hrs</p>
        <p className="mt-6 text-[14px] text-[#516f90]">Total firm time reclaimed / month</p>
        <p className="font-display text-[3rem] leading-none text-[#222]">{Math.round(totalHours).toLocaleString()} hrs</p>
        <div className="mt-6 grid grid-cols-2 gap-4 text-[14px]">
          <div><p className="text-[#516f90]">Labor value reclaimed</p><p className="text-xl font-semibold text-[#101d3d]">{fmt(gross)}</p></div>
          <div><p className="text-[#516f90]">{planFor.name} plan cost</p><p className="text-xl font-semibold text-[#101d3d]">{fmt(cost)}</p></div>
          <div className="col-span-2 border-t border-[#d5dde5] pt-4"><p className="text-[#516f90]">Estimated net monthly savings</p><p className={`text-3xl font-semibold ${net >= 0 ? 'text-[#0b7a52]' : 'text-[#b42318]'}`}>{fmt(net)}</p></div>
        </div>
        <p className="mt-5 text-[12px] text-[#6b7f94]">* Savings are estimates based on the inputs above and are not guaranteed.</p>
      </div>
    </div>
  );
}
