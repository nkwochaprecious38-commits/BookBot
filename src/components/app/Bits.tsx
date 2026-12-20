import Link from 'next/link';
import { Lock } from 'lucide-react';
export const PageHead = ({ title, sub, actions }: { title: string; sub?: string; actions?: React.ReactNode }) => (
  <div className="flex flex-wrap items-end justify-between gap-4 mb-6"><div><h1>{title}</h1>{sub && <p className="text-[14px] text-[#516f90] mt-1 max-w-[720px]">{sub}</p>}</div>{actions}</div>
);
export const Stat = ({ label, value, hint, tone }: { label: string; value: React.ReactNode; hint?: string; tone?: 'good' | 'warn' | 'bad' }) => (
  <div className="card p-4"><p className="text-[12px] text-[#516f90] font-medium">{label}</p><p className={`text-[26px] font-semibold leading-tight mt-1 ${tone === 'bad' ? 'text-[#b42318]' : tone === 'warn' ? 'text-[#9a6200]' : tone === 'good' ? 'text-[#0b7a52]' : 'text-[#101d3d]'}`}>{value}</p>{hint && <p className="text-[12px] text-[#6b7f94] mt-0.5">{hint}</p>}</div>
);
export const Empty = ({ title, body, children }: { title: string; body?: string; children?: React.ReactNode }) => (
  <div className="card p-10 text-center"><p className="font-semibold text-[#101d3d]">{title}</p>{body && <p className="text-[14px] text-[#516f90] mt-1 max-w-[460px] mx-auto">{body}</p>}{children && <div className="mt-4">{children}</div>}</div>
);
export const Locked = ({ name, plan }: { name: string; plan: string }) => (
  <div className="card p-12 text-center max-w-[640px] mx-auto mt-10"><Lock className="mx-auto text-[#ffaf03]" size={36} /><h1 className="mt-3">{name} is on the {plan} plan</h1><p className="text-[14px] text-[#516f90] mt-2">Upgrade to unlock this module. Your data is safe and will be here when you do.</p><Link href="/app/billing" className="abtn mt-6">View plans</Link></div>
);
export const Pill = ({ s }: { s: string }) => {
  const m: Record<string, string> = { active: 'bg-[#e3f6ee] text-[#0b7a52]', connected: 'bg-[#e3f6ee] text-[#0b7a52]', approved: 'bg-[#e3f6ee] text-[#0b7a52]', auto_posted: 'bg-[#e3f1fb] text-[#0b5e92]', done: 'bg-[#e3f6ee] text-[#0b7a52]', balanced: 'bg-[#e3f6ee] text-[#0b7a52]', resolved: 'bg-[#e3f6ee] text-[#0b7a52]', posted: 'bg-[#e3f6ee] text-[#0b7a52]',
    needs_review: 'bg-[#fff3d6] text-[#9a6200]', attention: 'bg-[#fff3d6] text-[#9a6200]', onboarding: 'bg-[#fff3d6] text-[#9a6200]', medium: 'bg-[#fff3d6] text-[#9a6200]', in_progress: 'bg-[#e3f1fb] text-[#0b5e92]', open: 'bg-[#fff3d6] text-[#9a6200]', draft: 'bg-[#eaf0f6] text-[#33475b]',
    disconnected: 'bg-[#fde7e7] text-[#b42318]', rejected: 'bg-[#fde7e7] text-[#b42318]', high: 'bg-[#fde7e7] text-[#b42318]', blocked: 'bg-[#fde7e7] text-[#b42318]', past_due: 'bg-[#fde7e7] text-[#b42318]' };
  return <span className={`badge ${m[s] ?? ''}`}>{s.replace('_', ' ')}</span>;
};
export function ClientSelect({ clients, name = 'client_id', required, defaultValue, allowNone }: { clients: { id: string; name: string }[]; name?: string; required?: boolean; defaultValue?: string; allowNone?: boolean }) {
  return <select name={name} required={required} defaultValue={defaultValue} className="input" aria-label="Client">{(allowNone || !required) && <option value="">— {allowNone ? 'None' : 'Select client'} —</option>}{clients.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}</select>;
}
export const Table = ({ head, children }: { head: string[]; children: React.ReactNode }) => (
  <div className="card overflow-x-auto"><table className="w-full min-w-[640px]"><thead><tr>{head.map((h) => <th key={h} className="th">{h}</th>)}</tr></thead><tbody>{children}</tbody></table></div>
);
