import { NextResponse, type NextRequest } from 'next/server';
import { createClient } from '@/lib/supabase/server';
export async function GET(_: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return new NextResponse('Unauthorized', { status: 401 });
  const { data: doc } = await supabase.from('bb_documents').select('storage_path,name').eq('id', id).maybeSingle();   // RLS: only own firm
  if (!doc) return new NextResponse('Not found', { status: 404 });
  const { data } = await supabase.storage.from('bb-documents').createSignedUrl(doc.storage_path, 60, { download: doc.name });
  if (!data) return new NextResponse('Not found', { status: 404 });
  return NextResponse.redirect(data.signedUrl);
}
