import { NextResponse } from 'next/server'
import { createClient } from '@/lib/supabase/server'

export async function GET() {
  const supabase = createClient()

  const { data: draws, error } = await supabase
    .from('draws')
    .select('*')
    .eq('status', 'published')
    .order('draw_date', { ascending: false })

  if (error) return NextResponse.json({ error: error.message }, { status: 500 })

  // Get current user's draw entries if authenticated
  const { data: { user } } = await supabase.auth.getUser()
  let userEntries: Record<string, unknown>[] = []

  if (user) {
    const { data } = await supabase
      .from('draw_entries')
      .select('*')
      .eq('user_id', user.id)
      .in('draw_id', (draws || []).map((d: Record<string, unknown>) => d.id))
    userEntries = data || []
  }

  return NextResponse.json({ draws, userEntries })
}
