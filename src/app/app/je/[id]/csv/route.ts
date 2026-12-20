import { NextResponse, type NextRequest } from 'next/server';
import { createClient } from '@/lib/supabase/server';
import type { JeLine } from '@/lib/amortization';
export async function GET(_: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return new NextResponse('Unauthorized', { status: 401 });
  const { data } = await supabase.from('bb_journal_schedules').select('name,entries').eq('id', id).maybeSingle();
  if (!data) return new NextResponse('Not found', { status: 404 });
  const esc = (v: string | number) => `"${String(v).replace(/"/g, '""')}"`;
  const csv = 'period,date,debit,credit,amount,memo\n' + (data.entries as JeLine[]).map((l) => [l.period, l.date, esc(l.debit), esc(l.credit), l.amount.toFixed(2), esc(l.memo)].join(',')).join('\n');
  return new NextResponse(csv, { headers: { 'Content-Type': 'text/csv', 'Content-Disposition': `attachment; filename="${data.name.replace(/[^\w-]+/g, '_')}.csv"` } });
}
