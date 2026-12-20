import Link from 'next/link';
import AuthForm from '@/components/AuthForm';
import { forgot } from '@/app/actions/auth';
export const metadata = { title: 'Reset password' };
export default function Forgot() {
  return <AuthForm title="Reset your password" sub="Enter your email and we’ll send you a reset link." action={forgot} cta="Send reset link" fields={[{ name: 'email', label: 'Email', type: 'email', auto: 'email' }]} footer={<Link href="/login" className="text-teal font-semibold">← Back to log in</Link>} />;
}
