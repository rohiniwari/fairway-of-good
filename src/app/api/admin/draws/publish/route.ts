import { NextRequest, NextResponse } from 'next/server'
import { createAdminClient } from '@/lib/supabase/server'
import { requireAdmin } from '@/lib/auth'
import {
  countMatches,
  calculatePrizePools,
  calculateIndividualPrize,
  getMatchType,
} from '@/lib/draw-engine'
import { sendDrawResultsEmail } from '@/lib/email'

export async function POST(req: NextRequest) {
  await requireAdmin()
  const supabase = createAdminClient()

  const { draw_id } = await req.json()

  const { data: draw } = await supabase
    .from('draws').select('*').eq('id', draw_id).single()

  if (!draw) return NextResponse.json({ error: 'Draw not found' }, { status: 404 })
  if (!draw.drawn_numbers?.length)
    return NextResponse.json({ error: 'Run simulation first' }, { status: 400 })
  if (draw.status === 'published')
    return NextResponse.json({ error: 'Draw already published' }, { status: 409 })

  const drawnNumbers: number[] = draw.drawn_numbers

  // Get all active subscribers with their scores
  const { data: activeSubs } = await supabase
    .from('subscriptions')
    .select('user_id')
    .eq('status', 'active')

  const userIds = (activeSubs || []).map((s: { user_id: string }) => s.user_id)

  const { data: allScores } = await supabase
    .from('scores')
    .select('user_id, score')
    .in('user_id', userIds)

  // Group scores by user
  const scoresByUser: Record<string, number[]> = {}
  for (const row of allScores || []) {
    if (!scoresByUser[row.user_id]) scoresByUser[row.user_id] = []
    scoresByUser[row.user_id].push(row.score)
  }

  // Calculate prize pool
  const monthlyCount = (activeSubs || []).length
  const prizePool = monthlyCount * 9.99 * 0.6
  const pools = calculatePrizePools(prizePool, draw.jackpot_amount || 0)

  // Count winners per tier
  const tierWinners: Record<string, string[]> = { '5_match': [], '4_match': [], '3_match': [] }

  const entryInserts = []
  for (const userId of userIds) {
    const scores = scoresByUser[userId] || []
    const matchCount = countMatches(scores, drawnNumbers)
    const matchType = getMatchType(matchCount)

    entryInserts.push({
      draw_id,
      user_id: userId,
      score_values: scores,
      match_count: matchCount,
    })

    if (matchType) tierWinners[matchType].push(userId)
  }

  // Bulk insert draw entries
  if (entryInserts.length > 0) {
    await supabase.from('draw_entries').insert(entryInserts)
  }

  // Calculate individual prizes
  const fiveMatchPrize = calculateIndividualPrize(pools.fiveMatch, tierWinners['5_match'].length)
  const fourMatchPrize = calculateIndividualPrize(pools.fourMatch, tierWinners['4_match'].length)
  const threeMatchPrize = calculateIndividualPrize(pools.threeMatch, tierWinners['3_match'].length)

  // Insert winners
  const winnerInserts = [
    ...tierWinners['5_match'].map(uid => ({ draw_id, user_id: uid, match_type: '5_match', prize_amount: fiveMatchPrize })),
    ...tierWinners['4_match'].map(uid => ({ draw_id, user_id: uid, match_type: '4_match', prize_amount: fourMatchPrize })),
    ...tierWinners['3_match'].map(uid => ({ draw_id, user_id: uid, match_type: '3_match', prize_amount: threeMatchPrize })),
  ]
  if (winnerInserts.length > 0) {
    await supabase.from('winners').insert(winnerInserts)
  }

  // Jackpot rollover if no 5-match winners
  const jackpotRollover = tierWinners['5_match'].length === 0

  // Publish draw
  await supabase.from('draws').update({
    status: 'published',
    published_at: new Date().toISOString(),
    prize_pool: prizePool,
    five_match_pool: pools.fiveMatch,
    four_match_pool: pools.fourMatch,
    three_match_pool: pools.threeMatch,
    jackpot_rollover: jackpotRollover,
  }).eq('id', draw_id)

  // Send emails to all active subscribers
  const { data: profiles } = await supabase
    .from('profiles')
    .select('id, email, full_name')
    .in('id', userIds)

  for (const profile of profiles || []) {
    const entry = entryInserts.find(e => e.user_id === profile.id)
    if (!entry) continue
    const matchType = getMatchType(entry.match_count)
    let prize: number | null = null
    if (matchType === '5_match') prize = fiveMatchPrize
    else if (matchType === '4_match') prize = fourMatchPrize
    else if (matchType === '3_match') prize = threeMatchPrize

    try {
      await sendDrawResultsEmail(profile.email, profile.full_name, drawnNumbers, entry.match_count, prize)
    } catch (e) {
      console.error(`Email failed for ${profile.email}:`, e)
    }
  }

  return NextResponse.json({
    success: true,
    winners: {
      five_match: tierWinners['5_match'].length,
      four_match: tierWinners['4_match'].length,
      three_match: tierWinners['3_match'].length,
    },
    jackpot_rollover: jackpotRollover,
    prizes: { fiveMatchPrize, fourMatchPrize, threeMatchPrize },
  })
}
