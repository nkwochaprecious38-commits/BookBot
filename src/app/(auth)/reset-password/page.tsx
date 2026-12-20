import { redirect } from 'next/navigation';
import AuthForm from '@/components/AuthForm';
import { resetPassword } from '@/app/actions/auth';
import { createClient } from '@/lib/supabase/server';
export const metadata = { title: 'Choose a new password' };
export default async function Reset() {
  const { data: { user } } = await (await createClient()).auth.getUser();
  if (!user) redirect('/login?error=link-expired');
  return <AuthForm title="Choose a new password" action={resetPassword} cta="Update password" fields={[{ name: 'password', label: 'New password', type: 'password', auto: 'new-password' }, { name: 'confirm', label: 'Confirm password', type: 'password', auto: 'new-password' }]} footer={null} />;
}
