'use client';
import { useState, useTransition } from 'react';
export default function Reveal({ id, action }: { id: string; action: (id: string) => Promise<{ value?: string; error?: string }> }) {
  const [v, setV] = useState<string | null>(null); const [err, setErr] = useState(''); const [pending, start] = useTransition();
  if (v !== null) return <span className="inline-flex items-center gap-2"><code className="bg-[#f2f5f8] px-2 py-1 rounded text-[13px] select-all">{v}</code><button className="text-[12px] text-teal font-semibold" onClick={() => { navigator.clipboard?.writeText(v); }}>Copy</button><button className="text-[12px] text-[#6b7f94]" onClick={() => setV(null)}>Hide</button></span>;
  return <span><button disabled={pending} className="text-[12px] font-semibold px-2.5 py-1 rounded border border-[#cbd6e2]" onClick={() => start(async () => { const r = await action(id); if (r.value !== undefined) { setV(r.value); setErr(''); } else setErr(r.error ?? 'Failed'); })}>{pending ? '…' : 'Reveal'}</button>{err && <span role="alert" className="ml-2 text-[12px] text-[#b42318]">{err}</span>}</span>;
}
