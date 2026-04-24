import { NextRequest, NextResponse } from 'next/server'
import { createClient } from '@/lib/supabase/server'
import { createOrRetrieveCustomer, createCheckoutSession, PLANS } from '@/lib/stripe'

export async function POST(req: NextRequest) {
  const supabase = createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  const { plan, charityId, charityPercentage } = await req.json()

  if (!['monthly', 'yearly'].includes(plan))
    return NextResponse.json({ error: 'Invalid plan' }, { status: 400 })

  const { data: profile } = await supabase
    .from('profiles').select('email, full_name').eq('id', user.id).single()
  if (!profile) return NextResponse.json({ error: 'Profile not found' }, { status: 404 })

  // Create/retrieve Stripe customer
  const customer = await createOrRetrieveCustomer(profile.email, user.id)

  const appUrl = process.env.NEXT_PUBLIC_APP_URL!

  const session = await createCheckoutSession({
    customerId: customer.id,
    priceId: PLANS[plan as 'monthly' | 'yearly'].priceId,
    userId: user.id,
    plan,
    successUrl: `${appUrl}/user?subscribed=1`,
    cancelUrl: `${appUrl}/subscribe`,
  })

  // Pre-save charity preference (will be confirmed on webhook)
  if (charityId) {
    await supabase.from('subscriptions').upsert({
      user_id: user.id,
      stripe_customer_id: customer.id,
      plan,
      status: 'active',
      charity_id: charityId,
      charity_percentage: charityPercentage || 10,
    }, { onConflict: 'user_id' })
  }

  return NextResponse.json({ url: session.url })
}
