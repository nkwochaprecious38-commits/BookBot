import { NextResponse } from 'next/server';
import { createAdminClient } from '@/lib/supabase/server';
import { verifyStripeSignature } from '@/lib/stripe';
import { planByAmount, PLANS } from '@/lib/plans';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

/**
 * Stripe → BookBot. The ONLY path that activates a paid plan automatically.
 * Configure in Stripe: Developers → Webhooks → endpoint https://YOUR-DOMAIN/api/stripe/webhook
 * Events: checkout.session.completed, customer.subscription.updated, customer.subscription.deleted, invoice.payment_failed
 */
export async function POST(req: Request) {
  const secret = process.env.STRIPE_WEBHOOK_SECRET;
  if (!secret) return NextResponse.json({ error: 'Webhook not configured' }, { status: 503 });
  const raw = await req.text();
  if (!verifyStripeSignature(raw, req.headers.get('stripe-signature'), secret)) return NextResponse.json({ error: 'Invalid signature' }, { status: 400 });

  let event: { type: string; data: { object: Record<string, any> } }; // eslint-disable-line @typescript-eslint/no-explicit-any
  try { event = JSON.parse(raw); } catch { return NextResponse.json({ error: 'Bad payload' }, { status: 400 }); }
  const o = event.data.object;
  let db; try { db = createAdminClient(); } catch { return NextResponse.json({ error: 'Server not configured' }, { status: 503 }); }

  try {
    if (event.type === 'checkout.session.completed') {
      const orgId = o.client_reference_id as string | null;
      if (!orgId || o.payment_status === 'unpaid') return NextResponse.json({ received: true, ignored: 'no org or unpaid' });
      const total = Number(o.amount_total ?? 0);
      let plan = planByAmount(total); let licenses = 1;
      if (!plan) { const m = PLANS.find((p) => total > 0 && total % p.cents === 0); if (m) { plan = m; licenses = total / m.cents; } }
      if (!plan) return NextResponse.json({ received: true, ignored: `amount ${total} does not match a plan` });
      const { error } = await db.from('bb_subscriptions').upsert({ org_id: orgId, plan: plan.id, status: 'active', licenses, stripe_customer_id: o.customer ?? null, stripe_subscription_id: o.subscription ?? null, source: 'stripe_webhook', updated_at: new Date().toISOString() });
      if (error) throw error;
      await db.from('bb_notifications').insert({ org_id: orgId, user_id: null, title: `${plan.name} plan activated`, body: 'Thanks for subscribing. Your new limits are live.', href: '/app/billing' });
    } else if (event.type === 'customer.subscription.updated' || event.type === 'customer.subscription.deleted' || event.type === 'invoice.payment_failed') {
      const subId = (event.type === 'invoice.payment_failed' ? o.subscription : o.id) as string | undefined;
      if (subId) {
        const status = event.type === 'customer.subscription.deleted' ? 'canceled' : event.type === 'invoice.payment_failed' ? 'past_due' : o.status === 'active' || o.status === 'trialing' ? 'active' : o.status === 'past_due' || o.status === 'unpaid' ? 'past_due' : o.status === 'canceled' ? 'canceled' : null;
        if (status) await db.from('bb_subscriptions').update({ status, updated_at: new Date().toISOString(), current_period_end: o.current_period_end ? new Date(o.current_period_end * 1000).toISOString() : undefined }).eq('stripe_subscription_id', subId);
      }
    }
    return NextResponse.json({ received: true });
  } catch (e) {
    console.error('[stripe-webhook]', e);
    return NextResponse.json({ error: 'Processing failed' }, { status: 500 });   // Stripe will retry
  }
}
