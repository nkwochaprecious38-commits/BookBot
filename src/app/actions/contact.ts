'use server';
import { z } from 'zod';
import { createClient } from '@/lib/supabase/server';

const schema = z.object({
  name: z.string().trim().min(2, 'Please enter your name').max(120),
  email: z.string().trim().email('Enter a valid email address').max(200),
  topic: z.string().trim().max(60).optional(),
  message: z.string().trim().min(5, 'Please add a short message').max(4000),
  website: z.string().max(0).optional(), // honeypot
});
export type FormState = { ok?: boolean; error?: string };

export async function submitContact(_: FormState, fd: FormData): Promise<FormState> {
  const parsed = schema.safeParse(Object.fromEntries(fd));
  if (!parsed.success) return { error: parsed.error.issues[0].message };
  if (parsed.data.website) return { ok: true };                     // bot: pretend success
  const supabase = await createClient();
  const { name, email, topic, message } = parsed.data;
  const { error } = await supabase.from('bb_contact_messages').insert({ name, email, topic: topic ?? 'general', message });
  if (error) return { error: 'We could not send your message right now. Please try again in a moment.' };
  return { ok: true };
}
