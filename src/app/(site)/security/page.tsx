import type { Metadata } from 'next';
import { TitleBar, Cta } from '@/components/site/PageBits';
import { Lock, ShieldCheck, KeyRound, Database, UserCheck, FileLock } from 'lucide-react';
export const metadata: Metadata = { title: 'Security Protocols' };
const ITEMS = [
  [Database, 'Per-firm data isolation', 'Every table is protected by PostgreSQL Row Level Security. A query can only ever return rows belonging to a firm the signed-in user is a member of.'],
  [KeyRound, 'Encrypted credential vault', 'Client logins are encrypted on the server with AES-256-GCM using a unique IV per secret. The database stores ciphertext only.'],
  [UserCheck, 'Role-based access', 'Owner, admin, member and viewer roles are enforced in the database policies, not just in the interface.'],
  [FileLock, 'Private file storage', 'Documents live in a private bucket. Access requires a signed-in session and membership in the owning firm.'],
  [ShieldCheck, 'Verified payments', 'Plan upgrades are activated only by signature-verified Stripe webhooks, never by a browser redirect.'],
  [Lock, 'Server-side secrets', 'Service keys, AI keys and encryption keys never reach the browser and are never committed to source control.'],
] as const;
export default function Security() {
  return (<><TitleBar kicker="Security" h="Security protocols" sub="How BookBot protects your firm’s and your clients’ data." />
    <section className="py-16"><div className="wrap max-w-[1100px] grid gap-8 md:grid-cols-2">{ITEMS.map(([I, h, p]) => <div key={h} className="border border-[#dfe7ee] p-8 flex gap-5"><I className="text-teal shrink-0" size={34} /><div><h3 className="!normal-case !text-[1.5rem] !text-[#222]">{h}</h3><p className="copy mt-2 !text-[18px]">{p}</p></div></div>)}</div>
      <p className="wrap max-w-[1100px] mt-10 text-[16px] text-[#516f90]">BookBot has not yet completed a third-party compliance audit such as SOC 2. We will publish certifications here only when they are earned.</p></section>
    <Cta h="Questions about security?" p="We’re happy to walk through how the platform is built." href="/contact" label="Talk to us" /></>);
}
