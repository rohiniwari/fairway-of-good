import { NextRequest, NextResponse } from 'next/server'
import { createAdminClient } from '@/lib/supabase/server'
import { requireAdmin } from '@/lib/auth'
import { sendWinnerVerificationEmail } from '@/lib/email'
import { z } from 'zod'

const updateSchema = z.object({
  winner_id: z.string().uuid(),
  status: z.enum(['approved', 'rejected', 'paid']),
  admin_notes: z.string().optional(),
})

export async function GET() {
  await requireAdmin()
  const supabase = createAdminClient()

  const { data, error } = await supabase
    .from('winners')
    .select(`
      *,
      profiles ( full_name, email ),
      draws ( month_label, drawn_numbers )
    `)
    .order('created_at', { ascending: false })

  if (error) return NextResponse.json({ error: error.message }, { status: 500 })
  return NextResponse.json({ winners: data })
}

export async function PUT(req: NextRequest) {
  await requireAdmin()
  const supabase = createAdminClient()

  const body = await req.json()
  const parsed = updateSchema.safeParse(body)
  if (!parsed.success) return NextResponse.json({ error: parsed.error.flatten() }, { status: 400 })

  const { winner_id, status, admin_notes } = parsed.data

  const updateData: Record<string, unknown> = { status, admin_notes }
  if (status === 'paid') updateData.paid_at = new Date().toISOString()

  const { data: winner, error } = await supabase
    .from('winners')
    .update(updateData)
    .eq('id', winner_id)
    .select('*, profiles(full_name, email)')
    .single()

  if (error) return NextResponse.json({ error: error.message }, { status: 500 })

  // Send email on approval
  if (status === 'approved' && winner.profiles) {
    try {
      await sendWinnerVerificationEmail(
        winner.profiles.email,
        winner.profiles.full_name,
        winner.prize_amount,
        winner.match_type.replace('_', '-')
      )
    } catch (e) {
      console.error('Winner email failed:', e)
    }
  }

  return NextResponse.json({ winner })
}
