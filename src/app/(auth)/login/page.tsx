import Link from 'next/link';
import AuthForm from '@/components/AuthForm';
import { login } from '@/app/actions/auth';
export const metadata = { title: 'Log in' };
export default async function Login({ searchParams }: { searchParams: Promise<{ next?: string; error?: string }> }) {
  const sp = await searchParams;
  return <AuthForm title="Welcome back" sub={sp.error === 'link-expired' ? 'That link has expired. Please request a new one.' : 'Log in to your BookBot workspace.'} action={login} next={sp.next} cta="Log in"
    fields={[{ name: 'email', label: 'Email', type: 'email', auto: 'email' }, { name: 'password', label: 'Password', type: 'password', auto: 'current-password' }]}
    footer={<><Link href="/forgot-password" className="text-teal font-semibold">Forgot your password?</Link><p>New to BookBot? <Link href={sp.next ? `/signup?next=${encodeURIComponent(sp.next)}` : '/signup'} className="text-teal font-semibold">Create an account</Link></p></>} />;
}
