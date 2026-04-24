import { NextRequest, NextResponse } from 'next/server'
import { createClient } from '@/lib/supabase/server'
import { z } from 'zod'

const scoreSchema = z.object({
  score: z.number().int().min(1).max(45),
  played_date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
})

export async function GET() {
  const supabase = createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  const { data, error } = await supabase
    .from('scores')
    .select('*')
    .eq('user_id', user.id)
    .order('played_date', { ascending: false })
    .limit(5)

  if (error) return NextResponse.json({ error: error.message }, { status: 500 })
  return NextResponse.json({ scores: data })
}

export async function POST(req: NextRequest) {
  const supabase = createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  // Check active subscription
  const { data: sub } = await supabase
    .from('subscriptions').select('id').eq('user_id', user.id).eq('status', 'active').single()
  if (!sub) return NextResponse.json({ error: 'Active subscription required' }, { status: 403 })

  const body = await req.json()
  const parsed = scoreSchema.safeParse(body)
  if (!parsed.success) return NextResponse.json({ error: parsed.error.flatten() }, { status: 400 })

  const { score, played_date } = parsed.data

  // Check for duplicate date
  const { data: existing } = await supabase
    .from('scores').select('id').eq('user_id', user.id).eq('played_date', played_date).single()
  if (existing) return NextResponse.json({ error: 'A score already exists for this date' }, { status: 409 })

  // Insert (trigger handles rolling 5 limit)
  const { data, error } = await supabase
    .from('scores')
    .insert({ user_id: user.id, score, played_date })
    .select()
    .single()

  if (error) return NextResponse.json({ error: error.message }, { status: 500 })
  return NextResponse.json({ score: data }, { status: 201 })
}
