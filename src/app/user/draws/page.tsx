import { createClient } from '@/lib/supabase/server'
import { redirect } from 'next/navigation'
import { Badge, Card, ScoreBall } from '@/components/ui'

export default async function DrawsPage() {
  const supabase = createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) redirect('/login')

  const { data: draws } = await supabase
    .from('draws').select('*').eq('status', 'published').order('draw_date', { ascending: false })

  const { data: myEntries } = await supabase
    .from('draw_entries').select('*').eq('user_id', user.id)

  const { data: myWinnings } = await supabase
    .from('winners').select('*, draws(month_label)').eq('user_id', user.id)

  const entryMap = Object.fromEntries((myEntries || []).map((e: { draw_id: string; score_values: number[]; match_count: number }) => [e.draw_id, e]))
  const winMap = Object.fromEntries((myWinnings || []).map((w: { draw_id: string }) => [w.draw_id, w]))

  return (
    <div>
      <h1 className="font-head text-3xl font-extrabold mb-1">Draw History</h1>
      <p className="text-muted text-sm mb-8">Your participation in past and current draws</p>

      {(!draws || draws.length === 0) && (
        <Card className="text-center py-12">
          <div className="text-5xl mb-3">🎰</div>
          <div className="font-head text-xl font-bold mb-2">No draws yet</div>
          <p className="text-muted text-sm">Check back after the first draw is published.</p>
        </Card>
      )}

      <div className="space-y-5">
        {(draws || []).map((draw: { id: string; month_label: string; drawn_numbers: number[]; prize_pool: number; five_match_pool: number; four_match_pool: number; three_match_pool: number; jackpot_rollover: boolean }) => {
          const entry = entryMap[draw.id]
          const win = winMap[draw.id]
          const drawnNumbers: number[] = draw.drawn_numbers || []
          const myScores: number[] = entry?.score_values || []
          const matchCount = entry?.match_count || 0

          return (
            <Card key={draw.id} style={{ borderColor: win ? 'var(--gold)' : 'var(--border)' }}>
              <div className="flex items-center justify-between mb-4">
                <div className="font-head text-lg font-bold">{draw.month_label}</div>
                <div className="flex gap-2">
                  {win && <Badge variant="gold">🏆 Winner!</Badge>}
                  <Badge variant="gray">Complete</Badge>
                </div>
              </div>

              <div className="mb-4">
                <div className="text-xs text-muted mb-2">Drawn Numbers</div>
                <div className="flex gap-2 flex-wrap">
                  {drawnNumbers.map((n, i) => (
                    <ScoreBall key={i} score={n} isMatch={myScores.includes(n)} size={44} />
                  ))}
                </div>
              </div>

              {entry ? (
                <div className="bg-surface2 rounded-xl p-4">
                  <div className="text-xs text-muted mb-2">Your Scores</div>
                  <div className="flex gap-2 flex-wrap mb-3">
                    {myScores.map((s, i) => (
                      <ScoreBall key={i} score={s} isMatch={drawnNumbers.includes(s)} size={38} />
                    ))}
                  </div>
                  <div className="flex items-center justify-between text-sm">
                    <span className="text-muted">Matches:</span>
                    <span className="font-head font-bold" style={{ color: matchCount >= 3 ? 'var(--gold)' : 'var(--text)' }}>
                      {matchCount} / 5
                    </span>
                  </div>
                </div>
              ) : (
                <div className="bg-surface2 rounded-xl p-3 text-sm text-muted">
                  No scores recorded for this draw period.
                </div>
              )}

              {win && (
                <div className="mt-4 bg-gold/10 border border-gold/30 rounded-xl p-4">
                  <div className="font-head font-bold text-gold mb-1">
                    🏆 {win.match_type?.replace('_', '-').toUpperCase()} — £{win.prize_amount?.toFixed(2)}
                  </div>
                  <div className="text-xs text-muted capitalize">Status: {win.status}</div>
                </div>
              )}

              <div className="mt-3 grid grid-cols-3 gap-2 text-center">
                <div className="bg-surface2 rounded-lg p-2">
                  <div className="text-gold font-head font-bold text-sm">£{(draw.five_match_pool || draw.prize_pool * 0.4).toFixed(0)}</div>
                  <div className="text-xs text-muted">Jackpot</div>
                </div>
                <div className="bg-surface2 rounded-lg p-2">
                  <div className="text-accent2 font-head font-bold text-sm">£{(draw.four_match_pool || draw.prize_pool * 0.35).toFixed(0)}</div>
                  <div className="text-xs text-muted">4-Match</div>
                </div>
                <div className="bg-surface2 rounded-lg p-2">
                  <div className="text-accent font-head font-bold text-sm">£{(draw.three_match_pool || draw.prize_pool * 0.25).toFixed(0)}</div>
                  <div className="text-xs text-muted">3-Match</div>
                </div>
              </div>
            </Card>
          )
        })}
      </div>
    </div>
  )
}
