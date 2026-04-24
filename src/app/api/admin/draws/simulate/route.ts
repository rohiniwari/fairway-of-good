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

// POST /api/admin/draws/simulate
export async function POST(req: NextRequest) {
  await requireAdmin()
  const supabase = createAdminClient()

  const { draw_id, mode } = await req.json()

  const { data: draw } = await supabase
    .from('draws').select('*').eq('id', draw_id).single()
  if (!draw) return NextResponse.json({ error: 'Draw not found' }, { status: 404 })

  // Collect all user scores for algorithmic mode
  const { data: allScores } = await supabase
    .from('scores').select('score')
  const scoreValues = (allScores || []).map((s: { score: number }) => s.score)

  const drawn = generateDrawNumbers(mode as DrawMode || 'random', scoreValues)

  // Save simulated numbers (not yet published)
  const { data: updated } = await supabase
    .from('draws')
    .update({ drawn_numbers: drawn, mode, status: 'simulated' })
    .eq('id', draw_id)
    .select()
    .single()

  return NextResponse.json({ draw: updated, drawn_numbers: drawn })
}
