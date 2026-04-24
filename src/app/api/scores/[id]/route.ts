import { NextRequest, NextResponse } from 'next/server'
import { createClient } from '@/lib/supabase/server'
import { z } from 'zod'

const updateSchema = z.object({
  score: z.number().int().min(1).max(45).optional(),
  played_date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/).optional(),
})

export async function PUT(req: NextRequest, { params }: { params: { id: string } }) {
  const supabase = createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  const body = await req.json()
  const parsed = updateSchema.safeParse(body)
  if (!parsed.success) return NextResponse.json({ error: parsed.error.flatten() }, { status: 400 })

  // Ensure score belongs to user
  const { data: existing } = await supabase
    .from('scores').select('user_id').eq('id', params.id).single()
  if (!existing || existing.user_id !== user.id)
    return NextResponse.json({ error: 'Not found' }, { status: 404 })

  // Check date collision if date is changing
  if (parsed.data.played_date) {
    const { data: collision } = await supabase
      .from('scores').select('id').eq('user_id', user.id).eq('played_date', parsed.data.played_date).neq('id', params.id).single()
    if (collision) return NextResponse.json({ error: 'A score already exists for this date' }, { status: 409 })
  }

  const { data, error } = await supabase
    .from('scores').update(parsed.data).eq('id', params.id).select().single()
  if (error) return NextResponse.json({ error: error.message }, { status: 500 })
  return NextResponse.json({ score: data })
}

export async function DELETE(_req: NextRequest, { params }: { params: { id: string } }) {
  const supabase = createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  const { data: existing } = await supabase
    .from('scores').select('user_id').eq('id', params.id).single()
  if (!existing || existing.user_id !== user.id)
    return NextResponse.json({ error: 'Not found' }, { status: 404 })

  const { error } = await supabase.from('scores').delete().eq('id', params.id)
  if (error) return NextResponse.json({ error: error.message }, { status: 500 })
  return NextResponse.json({ success: true })
}
