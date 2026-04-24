import { NextRequest, NextResponse } from 'next/server'
import { stripe } from '@/lib/stripe'
import { createAdminClient } from '@/lib/supabase/server'
import { sendWelcomeEmail, sendSubscriptionCancelledEmail } from '@/lib/email'
import Stripe from 'stripe'

export const dynamic = 'force-dynamic'

export async function POST(req: NextRequest) {
  const body = await req.text()
  const sig = req.headers.get('stripe-signature')!

  let event: Stripe.Event
  try {
    event = stripe.webhooks.constructEvent(body, sig, process.env.STRIPE_WEBHOOK_SECRET!)
  } catch (err) {
    console.error('Webhook signature failed:', err)
    return NextResponse.json({ error: 'Invalid signature' }, { status: 400 })
  }

  const supabase = createAdminClient()

  try {
    switch (event.type) {
      case 'checkout.session.completed': {
        const session = event.data.object as Stripe.Checkout.Session
        const userId = session.subscription_data?.metadata?.supabase_user_id
        const plan = session.subscription_data?.metadata?.plan || 'monthly'
        if (!userId) break

        const subscription = await stripe.subscriptions.retrieve(session.subscription as string)

        await supabase.from('subscriptions').upsert({
          user_id: userId,
          stripe_customer_id: session.customer as string,
          stripe_subscription_id: session.subscription as string,
          plan,
          status: 'active',
          current_period_start: new Date(subscription.current_period_start * 1000).toISOString(),
          current_period_end: new Date(subscription.current_period_end * 1000).toISOString(),
        }, { onConflict: 'user_id' })

        // Send welcome email
        const { data: profile } = await supabase
          .from('profiles').select('email, full_name').eq('id', userId).single()
        if (profile) await sendWelcomeEmail(profile.email, profile.full_name)
        break
      }

      case 'customer.subscription.updated': {
        const sub = event.data.object as Stripe.Subscription
        const userId = sub.metadata?.supabase_user_id
        if (!userId) break

        await supabase.from('subscriptions')
          .update({
            status: sub.status === 'active' ? 'active' : sub.status === 'past_due' ? 'past_due' : 'lapsed',
            cancel_at_period_end: sub.cancel_at_period_end,
            current_period_start: new Date(sub.current_period_start * 1000).toISOString(),
            current_period_end: new Date(sub.current_period_end * 1000).toISOString(),
          })
          .eq('stripe_subscription_id', sub.id)
        break
      }

      case 'customer.subscription.deleted': {
        const sub = event.data.object as Stripe.Subscription
        const userId = sub.metadata?.supabase_user_id

        await supabase.from('subscriptions')
          .update({ status: 'cancelled' })
          .eq('stripe_subscription_id', sub.id)

        if (userId) {
          const { data: profile } = await supabase
            .from('profiles').select('email, full_name').eq('id', userId).single()
          if (profile) {
            const endDate = new Date(sub.current_period_end * 1000).toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' })
            await sendSubscriptionCancelledEmail(profile.email, profile.full_name, endDate)
          }
        }
        break
      }

      case 'invoice.payment_succeeded': {
        const invoice = event.data.object as Stripe.Invoice
        if (!invoice.subscription) break

        const { data: dbSub } = await supabase
          .from('subscriptions')
          .select('*, profiles(email, full_name)')
          .eq('stripe_subscription_id', invoice.subscription as string)
          .single()

        if (dbSub && dbSub.charity_id) {
          const amount = (invoice.amount_paid / 100) * (dbSub.charity_percentage / 100)
          const month = new Date().toISOString().slice(0, 7)

          await supabase.from('charity_contributions').insert({
            subscription_id: dbSub.id,
            user_id: dbSub.user_id,
            charity_id: dbSub.charity_id,
            amount,
            period_month: month,
          })
        }
        break
      }
    }
  } catch (err) {
    console.error('Webhook handler error:', err)
    return NextResponse.json({ error: 'Handler error' }, { status: 500 })
  }

  return NextResponse.json({ received: true })
}
