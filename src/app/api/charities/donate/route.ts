import { NextRequest, NextResponse } from 'next/server'
import { createClient } from '@/lib/supabase/server'
import { stripe } from '@/lib/stripe'
import { z } from 'zod'

const schema = z.object({
  charity_id: z.string().uuid(),
  amount: z.number().min(1).max(10000),
})

export async function POST(req: NextRequest) {
  const supabase = createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  const body = await req.json()
  const parsed = schema.safeParse(body)
  if (!parsed.success) return NextResponse.json({ error: parsed.error.flatten() }, { status: 400 })

  const { charity_id, amount } = parsed.data

  const { data: charity } = await supabase
    .from('charities').select('name').eq('id', charity_id).single()
  if (!charity) return NextResponse.json({ error: 'Charity not found' }, { status: 404 })

  const { data: profile } = await supabase
    .from('profiles').select('email').eq('id', user.id).single()

  const intent = await stripe.paymentIntents.create({
    amount: Math.round(amount * 100),
    currency: 'gbp',
    description: `Donation to ${charity.name}`,
    receipt_email: profile?.email,
    metadata: { user_id: user.id, charity_id, type: 'donation' },
  })

  await supabase.from('donations').insert({
    user_id: user.id,
    charity_id,
    amount,
    stripe_payment_intent_id: intent.id,
    status: 'pending',
  })

  return NextResponse.json({ client_secret: intent.client_secret })
}
