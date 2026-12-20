import Image from 'next/image';

export interface MockSpec {
  title: string; sub?: string;
  layout: 'table' | 'kanban' | 'thread' | 'chart' | 'checklist' | 'vault' | 'schedule';
  stats?: Array<[string, string]>;
  rows?: string[][];           // last column = status keyword (ok | warn | bad | info) when 4+ columns
  cols?: string[];
}
const tone: Record<string, string> = { ok: 'bg-[#e3f6ee] text-[#0b7a52]', warn: 'bg-[#fff3d6] text-[#9a6200]', bad: 'bg-[#fde7e7] text-[#b42318]', info: 'bg-[#e3f1fb] text-[#0b5e92]' };
const lbl: Record<string, string> = { ok: 'Complete', warn: 'Review', bad: 'Action', info: 'In progress' };

/** A faux application window – built from real markup so it scales crisply at every breakpoint. */
export default function Mock({ spec, className = '', dark = false }: { spec: MockSpec; className?: string; dark?: boolean }) {
  return (
    <div className={`rounded-[14px] bg-white shadow-[0_24px_60px_rgba(8,30,60,.28)] border border-[#dfe7ee] overflow-hidden text-left font-ui text-[#25364a] select-none ${className}`} aria-hidden>
      <div className="flex items-center justify-between px-4 py-2.5 border-b border-[#e8eef4] bg-white">
        <div className="flex items-center gap-2"><Image src="/mark.png" alt="" width={22} height={22} className="h-[18px] w-auto" /><span className="text-[10px] font-semibold tracking-wide text-[#101d3d]">BookBot</span></div>
        <div className="flex items-center gap-2"><span className="h-2 w-2 rounded-full bg-[#ffaf03]" /><span className="h-5 w-5 rounded-full bg-[#101d3d]" /></div>
      </div>
      <div className="p-4 sm:p-5 bg-[#fafcfd]">
        <div className="flex items-end justify-between mb-3">
          <div><div className="text-[15px] font-semibold text-[#101d3d]">{spec.title}</div>{spec.sub && <div className="text-[10px] text-[#6b7f94]">{spec.sub}</div>}</div>
          <div className="flex gap-1.5"><span className="text-[9px] border border-[#cbd6e2] rounded px-2 py-1 bg-white">Filter</span><span className="text-[9px] rounded px-2 py-1 bg-[#00a4bd] text-white font-semibold">Add new</span></div>
        </div>
        {spec.stats && (
          <div className="grid grid-cols-3 gap-2 mb-3">
            {spec.stats.map(([k, v]) => <div key={k} className="bg-white border border-[#e3eaf1] rounded-md p-2.5"><div className="text-[9px] text-[#6b7f94]">{k}</div><div className="text-[15px] font-semibold text-[#101d3d] leading-tight">{v}</div></div>)}
          </div>
        )}
        {spec.layout === 'table' && spec.rows && (
          <div className="bg-white border border-[#e3eaf1] rounded-md overflow-hidden">
            {spec.cols && <div className="grid grid-cols-[1.6fr_1fr_.8fr_.9fr] px-3 py-1.5 bg-[#f4f7fa] text-[8px] uppercase tracking-wider text-[#6b7f94] font-semibold">{spec.cols.map((c) => <span key={c}>{c}</span>)}</div>}
            {spec.rows.map((r, i) => (
              <div key={i} className="grid grid-cols-[1.6fr_1fr_.8fr_.9fr] items-center px-3 py-2 border-t border-[#eef2f6] text-[10px]">
                <span className="font-medium truncate pr-2">{r[0]}</span><span className="text-[#6b7f94] truncate">{r[1]}</span><span className="tabular-nums">{r[2]}</span>
                <span><span className={`px-1.5 py-0.5 rounded-full text-[8px] font-semibold ${tone[r[3]] ?? tone.info}`}>{lbl[r[3]] ?? r[3]}</span></span>
              </div>
            ))}
          </div>
        )}
        {spec.layout === 'kanban' && (
          <div className="grid grid-cols-3 gap-2">{['To do', 'In progress', 'Done'].map((c, ci) => (
            <div key={c} className="bg-[#f1f5f9] rounded-md p-2"><div className="text-[9px] font-semibold text-[#516f90] mb-1.5">{c}</div>
              {(spec.rows ?? []).filter((_, i) => i % 3 === ci).map((r, i) => <div key={i} className="bg-white border border-[#e3eaf1] rounded p-2 mb-1.5"><div className="text-[10px] font-medium leading-tight">{r[0]}</div><div className="text-[8px] text-[#6b7f94] mt-1">{r[1]}</div></div>)}
            </div>))}</div>
        )}
        {spec.layout === 'thread' && (
          <div className="space-y-2">{(spec.rows ?? []).map((r, i) => (
            <div key={i} className="flex gap-2 bg-white border border-[#e3eaf1] rounded-md p-2.5"><span className="h-6 w-6 rounded-full shrink-0" style={{ background: ['#00a4bd', '#101d3d', '#ffaf03', '#01bda5'][i % 4] }} /><div><div className="text-[10px] font-semibold">{r[0]} <span className="font-normal text-[#6b7f94]">· {r[1]}</span></div><div className="text-[10px] text-[#46596e] leading-snug">{r[2]}</div></div></div>))}</div>
        )}
        {spec.layout === 'chart' && (
          <div className="bg-white border border-[#e3eaf1] rounded-md p-3"><div className="flex items-end gap-2 h-24">{[42, 55, 61, 58, 72, 78, 84, 88, 91, 94].map((h, i) => <div key={i} className="flex-1 rounded-t" style={{ height: `${h}%`, background: i > 6 ? '#00a4bd' : '#bfe6ee' }} />)}</div><div className="flex justify-between text-[8px] text-[#6b7f94] mt-1"><span>Jan</span><span>Mar</span><span>May</span><span>Jul</span><span>Sep</span><span>Nov</span></div></div>
        )}
        {spec.layout === 'checklist' && (
          <div className="bg-white border border-[#e3eaf1] rounded-md divide-y divide-[#eef2f6]">{(spec.rows ?? []).map((r, i) => <div key={i} className="flex items-center gap-2 px-3 py-2 text-[10px]"><span className={`h-3.5 w-3.5 rounded-sm border ${r[1] === 'ok' ? 'bg-[#00a4bd] border-[#00a4bd]' : 'border-[#9fb2c4]'}`} /><span className={r[1] === 'ok' ? 'line-through text-[#6b7f94]' : ''}>{r[0]}</span></div>)}</div>
        )}
        {spec.layout === 'vault' && (
          <div className="bg-white border border-[#e3eaf1] rounded-md divide-y divide-[#eef2f6]">{(spec.rows ?? []).map((r, i) => <div key={i} className="flex items-center justify-between px-3 py-2 text-[10px]"><span className="font-medium">{r[0]}<span className="text-[#6b7f94] font-normal"> · {r[1]}</span></span><span className="tracking-[3px] text-[#6b7f94]">••••••••</span></div>)}</div>
        )}
        {spec.layout === 'schedule' && (
          <div className="bg-white border border-[#e3eaf1] rounded-md overflow-hidden">{(spec.rows ?? []).map((r, i) => <div key={i} className="grid grid-cols-4 px-3 py-1.5 text-[10px] border-t first:border-t-0 border-[#eef2f6] tabular-nums"><span>{r[0]}</span><span>{r[1]}</span><span className="text-[#00a4bd]">{r[2]}</span><span className="text-right">{r[3]}</span></div>)}</div>
        )}
      </div>
    </div>
  );
}
