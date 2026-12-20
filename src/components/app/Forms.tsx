'use client';
import { useActionState, useEffect, useRef } from 'react';
import { useFormStatus } from 'react-dom';
import type { Result } from '@/lib/action';

export function Submit({ children, className = 'abtn', pendingText = 'Working…' }: { children: React.ReactNode; className?: string; pendingText?: string }) {
  const { pending } = useFormStatus();
  return <button type="submit" disabled={pending} className={className}>{pending ? pendingText : children}</button>;
}
/** Form wired to a server action with inline success / error feedback. */
export function ActionForm({ action, children, className = '', reset = true }: { action: (fd: FormData) => Promise<Result>; children: React.ReactNode; className?: string; reset?: boolean }) {
  const [state, run] = useActionState<Result, FormData>(async (_s, fd) => action(fd), {});
  const ref = useRef<HTMLFormElement>(null);
  useEffect(() => { if (state.ok && reset) ref.current?.reset(); }, [state, reset]);
  return (
    <form ref={ref} action={run} className={className}>
      {children}
      {state.error && <p role="alert" className="mt-3 text-[13px] text-[#b42318] bg-[#fef3f2] border border-[#f0c4c0] rounded px-3 py-2">{state.error}</p>}
      {state.ok && <p role="status" className="mt-3 text-[13px] text-[#0b7a52] bg-[#e3f6ee] border border-[#bfe8d5] rounded px-3 py-2">{state.ok}</p>}
    </form>
  );
}
/** Small inline button for row-level actions (delete, approve…). */
export function RowAction({ action, label, confirm, danger, children }: { action: (fd: FormData) => Promise<Result>; label: string; confirm?: string; danger?: boolean; children?: React.ReactNode }) {
  const [state, run] = useActionState<Result, FormData>(async (_s, fd) => action(fd), {});
  return (
    <form action={run} onSubmit={(e) => { if (confirm && !window.confirm(confirm)) e.preventDefault(); }} className="inline-flex items-center gap-2">
      {children}
      <Submit className={`text-[12px] font-semibold px-2.5 py-1 rounded border ${danger ? 'text-[#b42318] border-[#f0c4c0] hover:bg-[#fef3f2]' : 'text-[#101d3d] border-[#cbd6e2] hover:bg-[#f2f5f8]'}`} pendingText="…">{label}</Submit>
      {state.error && <span role="alert" className="text-[12px] text-[#b42318]">{state.error}</span>}
    </form>
  );
}

/** Approve/reject control for a review-queue item, with inline error feedback. */
export function ReviewForm({ action, id, suggested, categories }: { action: (fd: FormData) => Promise<Result>; id: string; suggested: string; categories: readonly string[] }) {
  const [state, run] = useActionState<Result, FormData>(async (_s, fd) => action(fd), {});
  return (
    <form action={run} className="flex flex-wrap gap-1.5 items-center">
      <input type="hidden" name="id" value={id} />
      <input type="hidden" name="action" defaultValue="approve" />
      <select name="category" defaultValue={suggested} className="input !py-1 !text-[12px] !w-[170px]" aria-label="Category"><option value="">Choose…</option>{categories.map((c) => <option key={c}>{c}</option>)}</select>
      <button type="submit" onClick={(e) => { (e.currentTarget.form!.elements.namedItem('action') as HTMLInputElement).value = 'approve'; }} className="text-[12px] font-semibold px-2 py-1 rounded bg-[#00a4bd] text-white">Approve</button>
      <button type="submit" onClick={(e) => { (e.currentTarget.form!.elements.namedItem('action') as HTMLInputElement).value = 'reject'; }} className="text-[12px] font-semibold px-2 py-1 rounded border border-[#f0c4c0] text-[#b42318]">Reject</button>
      {state.error && <span role="alert" className="w-full text-[11px] text-[#b42318]">{state.error}</span>}
    </form>
  );
}
