'use server';
import { redirect } from 'next/navigation';
import { headers } from 'next/headers';
import { z } from 'zod';
import { createClient } from '@/lib/supabase/server';

export type AuthState = { error?: string; ok?: string };
const safeNext = (n: FormDataEntryValue | null) => { const s = String(n ?? ''); return s.startsWith('/app') ? s : '/app'; };
async function origin() { const h = await headers(); return process.env.NEXT_PUBLIC_SITE_URL || `${h.get('x-forwarded-proto') ?? 'https'}://${h.get('host')}`; }

export async function login(_: AuthState, fd: FormData): Promise<AuthState> {
  const p = z.object({ email: z.string().email('Enter a valid email'), password: z.string().min(1, 'Enter your password') }).safeParse(Object.fromEntries(fd));
  if (!p.success) return { error: p.error.issues[0].message };
  const supabase = await createClient();
  const { error } = await supabase.auth.signInWithPassword(p.data);
  if (error) return { error: error.message === 'Email not confirmed' ? 'Please confirm your email first. Check your inbox for the confirmation link.' : 'Invalid email or password.' };
  redirect(safeNext(fd.get('next')));
}
export async function signup(_: AuthState, fd: FormData): Promise<AuthState> {
  const p = z.object({ full_name: z.string().trim().min(2, 'Enter your name'), firm_name: z.string().trim().min(2, 'Enter your firm name'), email: z.string().email('Enter a valid email'), password: z.string().min(8, 'Password must be at least 8 characters') }).safeParse(Object.fromEntries(fd));
  if (!p.success) return { error: p.error.issues[0].message };
  const supabase = await createClient();
  const { data, error } = await supabase.auth.signUp({ email: p.data.email, password: p.data.password, options: { data: { app: 'bookbot', full_name: p.data.full_name, firm_name: p.data.firm_name }, emailRedirectTo: `${await origin()}/auth/callback?next=${encodeURIComponent(safeNext(fd.get('next')))}` } });
  if (error) return { error: error.message };
  if (data.session) redirect(safeNext(fd.get('next')));      // email confirmation disabled
  return { ok: 'Account created. Check your email to confirm your address, then log in.' };
}
export async function forgot(_: AuthState, fd: FormData): Promise<AuthState> {
  const p = z.string().email('Enter a valid email').safeParse(fd.get('email'));
  if (!p.success) return { error: p.error.issues[0].message };
  const supabase = await createClient();
  await supabase.auth.resetPasswordForEmail(p.data, { redirectTo: `${await origin()}/auth/callback?next=/reset-password` });
  return { ok: 'If an account exists for that email, a reset link is on its way.' };   // no account enumeration
}
export async function resetPassword(_: AuthState, fd: FormData): Promise<AuthState> {
  const p = z.object({ password: z.string().min(8, 'Password must be at least 8 characters'), confirm: z.string() }).refine((v) => v.password === v.confirm, { message: 'Passwords do not match', path: ['confirm'] }).safeParse(Object.fromEntries(fd));
  if (!p.success) return { error: p.error.issues[0].message };
  const supabase = await createClient();
  const { error } = await supabase.auth.updateUser({ password: p.data.password });
  if (error) return { error: error.message };
  redirect('/app');
}
export async function logout() { const supabase = await createClient(); await supabase.auth.signOut(); redirect('/'); }
