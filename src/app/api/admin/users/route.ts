import { NextRequest, NextResponse } from 'next/server'
import { createAdminClient } from '@/lib/supabase/server'
import { requireAdmin } from '@/lib/auth'

export async function GET(req: NextRequest) {
  await requireAdmin()
  const supabase = createAdminClient()

  const { searchParams } = new URL(req.url)
  const search = searchParams.get('search') || ''

  let query = supabase
    .from('profiles')
    .select(`
      *,
      subscriptions (
        id, plan, status, charity_percentage, charity_id,
        current_period_end, cancel_at_period_end,
        charities ( name, color )
      ),
      scores ( id, score, played_date )
    `)
    .order('created_at', { ascending: false })

  if (search) {
    query = query.or(`full_name.ilike.%${search}%,email.ilike.%${search}%`)
  }

  const { data, error } = await query
  if (error) return NextResponse.json({ error: error.message }, { status: 500 })
  return NextResponse.json({ users: data })
}

export async function PUT(req: NextRequest) {
  await requireAdmin()
  const supabase = createAdminClient()

  const { user_id, full_name, role } = await req.json()
  if (!user_id) return NextResponse.json({ error: 'user_id required' }, { status: 400 })

  const { data, error } = await supabase
    .from('profiles')
    .update({ full_name, role })
    .eq('id', user_id)
    .select()
    .single()

  if (error) return NextResponse.json({ error: error.message }, { status: 500 })
  return NextResponse.json({ user: data })
}
