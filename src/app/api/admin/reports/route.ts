import { NextResponse } from 'next/server'
import { createAdminClient } from '@/lib/supabase/server'
import { requireAdmin } from '@/lib/auth'

export async function GET() {
  await requireAdmin()
  const supabase = createAdminClient()

  const [
    { count: totalUsers },
    { count: activeUsers },
    { data: subs },
    { data: draws },
    { data: winners },
    { data: charities },
    { data: contributions },
  ] = await Promise.all([
    supabase.from('profiles').select('*', { count: 'exact', head: true }),
    supabase.from('subscriptions').select('*', { count: 'exact', head: true }).eq('status', 'active'),
    supabase.from('subscriptions').select('plan, status'),
    supabase.from('draws').select('month_label, prize_pool, status').eq('status', 'published').order('draw_date', { ascending: false }).limit(6),
    supabase.from('winners').select('match_type, prize_amount, status'),
    supabase.from('charities').select('name, color, total_raised').eq('is_active', true),
    supabase.from('charity_contributions').select('amount, period_month, charity_id'),
  ])

  const monthlyCount = (subs || []).filter((s: { plan: string }) => s.plan === 'monthly' && (s as { status: string }).status === 'active').length
  const yearlyCount = (subs || []).filter((s: { plan: string }) => s.plan === 'yearly' && (s as { status: string }).status === 'active').length
  const lapsedCount = (subs || []).filter((s: { status: string }) => s.status !== 'active').length

  const totalPrizePool = (draws || []).reduce((sum: number, d: { prize_pool: number }) => sum + (d.prize_pool || 0), 0)
  const totalPaid = (winners || [])
    .filter((w: { status: string }) => w.status === 'paid')
    .reduce((sum: number, w: { prize_amount: number }) => sum + (w.prize_amount || 0), 0)
  const totalCharityRaised = (contributions || []).reduce((sum: number, c: { amount: number }) => sum + (c.amount || 0), 0)

  return NextResponse.json({
    overview: {
      totalUsers,
      activeUsers,
      monthlyCount,
      yearlyCount,
      lapsedCount,
      totalPrizePool,
      totalPaid,
      totalCharityRaised,
    },
    draws,
    charities,
    contributions,
    winnersByType: {
      five: (winners || []).filter((w: { match_type: string }) => w.match_type === '5_match').length,
      four: (winners || []).filter((w: { match_type: string }) => w.match_type === '4_match').length,
      three: (winners || []).filter((w: { match_type: string }) => w.match_type === '3_match').length,
    },
  })
}
