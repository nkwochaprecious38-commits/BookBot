import Link from 'next/link';
import AuthForm from '@/components/AuthForm';
import { signup } from '@/app/actions/auth';
export const metadata = { title: 'Sign up' };
export default async function Signup({ searchParams }: { searchParams: Promise<{ next?: string }> }) {
  const sp = await searchParams;
  return <AuthForm title="Create your firm workspace" sub="Start with a free sandbox. No credit card required." action={signup} next={sp.next} cta="Create account"
    fields={[{ name: 'full_name', label: 'Your name', auto: 'name' }, { name: 'firm_name', label: 'Firm name', auto: 'organization' }, { name: 'email', label: 'Work email', type: 'email', auto: 'email' }, { name: 'password', label: 'Password (8+ characters)', type: 'password', auto: 'new-password' }]}
    footer={<p>Already have an account? <Link href="/login" className="text-teal font-semibold">Log in</Link></p>} />;
}
