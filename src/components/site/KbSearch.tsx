'use client';
import { useMemo, useState } from 'react';
import { Search } from 'lucide-react';
import { KB } from '@/content/pages';
export default function KbSearch() {
  const [q, setQ] = useState('');
  const items = useMemo(() => KB.filter((k) => (k.q + k.a + k.cat).toLowerCase().includes(q.toLowerCase())), [q]);
  const cats = [...new Set(items.map((i) => i.cat))];
  return (
    <div className="font-body">
      <div className="relative max-w-[640px]"><Search className="absolute left-4 top-1/2 -translate-y-1/2 text-[#7c8794]" size={20} /><input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search the knowledge base…" className="w-full border border-[#cbd6e2] py-3.5 pl-12 pr-4 text-[18px] outline-none focus:border-teal" aria-label="Search help articles" /></div>
      {cats.length === 0 && <p className="mt-10 copy">No articles match “{q}”. Try another term or <a className="text-teal font-bold" href="/contact">contact support</a>.</p>}
      {cats.map((c) => (<div key={c} className="mt-10"><h3 className="!text-[#222]">{c}</h3>
        <div className="mt-4 divide-y divide-[#d5dde5] border-y border-[#d5dde5]">{items.filter((i) => i.cat === c).map((i) => <details key={i.q} className="faq py-4"><summary className="font-display text-[1.25rem] text-[#222]">{i.q}</summary><p className="copy mt-2">{i.a}</p></details>)}</div></div>))}
    </div>
  );
}
