'use client';
import Link from 'next/link';
import Image from 'next/image';
import { useActionState } from 'react';
import type { AuthState } from '@/app/actions/auth';

type Field = { name: string; label: string; type?: string; auto?: string };
export default function AuthForm({ title, sub, action, fields, cta, next, footer }: { title: string; sub?: string; action: (s: AuthState, f: FormData) => Promise<AuthState>; fields: Field[]; cta: string; next?: string; footer: React.ReactNode }) {
  const [s, run, pending] = useActionState(action, {});
  return (
    <div className="min-h-screen grid lg:grid-cols-[1fr_1.1fr] font-ui">
      <div className="flex flex-col justify-center px-6 sm:px-14 py-12 bg-white">
        <Link href="/" className="mb-10"><Image src="/logo.png" alt="BookBot" width={160} height={54} priority className="h-[44px] w-auto" /></Link>
        <h1 className="!text-[1.9rem]">{title}</h1>{sub && <p className="text-[#516f90] mt-1 text-[15px]">{sub}</p>}
        <form action={run} className="mt-8 space-y-4 max-w-[400px]">
          {next && <input type="hidden" name="next" value={next} />}
          {fields.map((f) => <label key={f.name} className="block text-[14px] text-[#33475b]">{f.label}<input name={f.name} type={f.type ?? 'text'} required autoComplete={f.auto} className="input mt-1" /></label>)}
          {s.error && <p role="alert" className="text-[14px] text-[#b42318] bg-[#fef3f2] border border-[#f0c4c0] rounded p-3">{s.error}</p>}
          {s.ok && <p role="status" className="text-[14px] text-[#0b7a52] bg-[#e3f6ee] border border-[#bfe8d5] rounded p-3">{s.ok}</p>}
          <button className="abtn w-full justify-center !py-3" disabled={pending}>{pending ? 'Please wait…' : cta}</button>
        </form>
        <div className="mt-6 text-[14px] text-[#516f90] max-w-[400px] space-y-2">{footer}</div>
      </div>
      <div className="hidden lg:flex relative bg-gradient-to-br from-[#0b4f6e] to-[#0a7fa8] items-center justify-center p-16 text-white">
        <div className="max-w-[460px]"><h2 className="!text-white !text-[2.6rem] font-display">AI accounting, built for accounting firms.</h2><p className="mt-4 font-body text-[22px] text-white/90">Connect accounts, categorize transactions, reconcile statements and close the month, all in one workspace.</p></div>
      </div>
    </div>
  );
}
