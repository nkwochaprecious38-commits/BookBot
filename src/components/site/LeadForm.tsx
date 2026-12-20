'use client';
import { useActionState } from 'react';
import { submitContact, type FormState } from '@/app/actions/contact';

export default function LeadForm({ topic = 'general', cta = 'Send message', placeholder = 'How can we help?', topics }: { topic?: string; cta?: string; placeholder?: string; topics?: string[] }) {
  const [state, action, pending] = useActionState<FormState, FormData>(submitContact, {});
  if (state.ok) return <div role="status" className="border-l-4 border-mint bg-white p-6 shadow-card"><h4 className="!text-[#222]">Thank you.</h4><p className="copy mt-1">Your message is in. We’ll reply to the email you provided.</p></div>;
  return (
    <form action={action} className="space-y-4 font-ui text-[15px]">
      <input type="text" name="website" tabIndex={-1} autoComplete="off" className="hidden" aria-hidden />
      <div className="grid gap-4 sm:grid-cols-2">
        <label className="block"><span className="text-[#33475b]">Name</span><input name="name" required className="input mt-1" autoComplete="name" /></label>
        <label className="block"><span className="text-[#33475b]">Email</span><input name="email" type="email" required className="input mt-1" autoComplete="email" /></label>
      </div>
      {topics ? <label className="block"><span className="text-[#33475b]">Topic</span><select name="topic" className="input mt-1" defaultValue={topics[0]}>{topics.map((t) => <option key={t}>{t}</option>)}</select></label> : <input type="hidden" name="topic" value={topic} />}
      <label className="block"><span className="text-[#33475b]">Message</span><textarea name="message" required rows={5} placeholder={placeholder} className="input mt-1" /></label>
      {state.error && <p role="alert" className="text-[#b42318]">{state.error}</p>}
      <button disabled={pending} className="btn disabled:opacity-60">{pending ? 'Sending…' : cta}</button>
    </form>
  );
}
