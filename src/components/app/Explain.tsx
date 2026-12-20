'use client';
import { useState, useTransition } from 'react';
export default function Explain({ id, action }: { id: string; action: (id: string) => Promise<{ text?: string; error?: string }> }) {
  const [out, setOut] = useState<{ text?: string; error?: string } | null>(null); const [p, start] = useTransition();
  return <div><button disabled={p} className="text-[12px] font-semibold px-2.5 py-1 rounded border border-[#cbd6e2]" onClick={() => start(async () => setOut(await action(id)))}>{p ? 'Thinking…' : 'Explain with AI'}</button>{out?.text && <p className="mt-2 text-[12px] text-[#33475b] bg-[#f2f5f8] rounded p-2 max-w-md">{out.text}</p>}{out?.error && <p role="alert" className="mt-2 text-[12px] text-[#b42318]">{out.error}</p>}</div>;
}
