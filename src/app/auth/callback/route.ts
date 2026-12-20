import { NextResponse, type NextRequest } from 'next/server';
import { createClient } from '@/lib/supabase/server';
export async function GET(req: NextRequest) {
  const url = new URL(req.url);
  const code = url.searchParams.get('code');
  const next = url.searchParams.get('next');
  const dest = next && (next.startsWith('/app') || next === '/reset-password') ? next : '/app';
  const base = process.env.NEXT_PUBLIC_SITE_URL || url.origin;
  if (code) {
    const supabase = await createClient();
    const { error } = await supabase.auth.exchangeCodeForSession(code);
    if (!error) return NextResponse.redirect(new URL(dest, base));
  }
  return NextResponse.redirect(new URL('/login?error=link-expired', base));
}
