import { NextRequest, NextResponse } from 'next/server'
import { createAdminClient } from '@/lib/supabase/server'
import { requireAdmin } from '@/lib/auth'
import {
  generateDrawNumbers,
  countMatches,
  calculatePrizePools,
  calculateIndividualPrize,
  getMatchType,
  type DrawMode,
} from '@/lib/draw-engine'
import { sendDrawResultsEmail } from '@/lib/email'
import { z } from 'zod'

const simulateSchema = z.object({
  draw_id: z.string().uuid(),
  mode: z.enum(['random', 'weighted_most', 'weighted_least']).default('random'),
})

const publishSchema = z.object({
  draw_id: z.string().uuid(),
})

// GET — list all draws for admin
export async function GET() {
  await requireAdmin()
  const supabase = createAdminClient()

  const { data, error } = await supabase
    .from('draws')
    .select('*')
    .order('draw_date', { ascending: false })

  if (error) return NextResponse.json({ error: error.message }, { status: 500 })
  return NextResponse.json({ draws: data })
}

// POST — create a new draw record
export async function POST(req: NextRequest) {
  await requireAdmin()
  const supabase = createAdminClient()

  const body = await req.json()
  const { month_label, draw_date, mode, jackpot_amount } = body

  const { data, error } = await supabase
    .from('draws')
    .insert({ month_label, draw_date, mode: mode || 'random', jackpot_amount: jackpot_amount || 0 })
    .select()
    .single()

  if (error) return NextResponse.json({ error: error.message }, { status: 500 })
  return NextResponse.json({ draw: data }, { status: 201 })
}
