import { createClient } from '@/lib/supabase/server'
import { redirect } from 'next/navigation'
import Link from 'next/link'
import { Badge, StatCard, Card, ScoreBall, ProgressBar } from '@/components/ui'

export default async function UserOverviewPage() {
  const supabase = createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) redirect('/login')

  const [
    { data: profile },
    { data: sub },
    { data: scores },
    { data: latestDraw },
    { data: myWinnings },
  ] = await Promise.all([
    supabase.from('profiles').select('*').eq('id', user.id).single(),
    supabase.from('subscriptions').select('*, charities(name,color,cause)').eq('user_id', user.id).single(),
    supabase.from('scores').select('*').eq('user_id', user.id).order('played_date', { ascending: false }).limit(5),
    supabase.from('draws').select('*').eq('status', 'published').order('draw_date', { ascending: false }).limit(1).single(),
    supabase.from('winners').select('*, draws(month_label)').eq('user_id', user.id).order('created_at', { ascending: false }).limit(5),
  ])

  const drawnNumbers: number[] = latestDraw?.drawn_numbers || []
  const myScoreValues = (scores || []).map((s: { score: number }) => s.score)
  const matchCount = myScoreValues.filter((s: number) => drawnNumbers.includes(s)).length

  const planFee = sub?.plan === 'yearly' ? 89.99 : 9.99
  const charityAmount = sub ? (planFee * (sub.charity_percentage || 10) / 100).toFixed(2) : '0.00'
  const renewalDate = sub?.current_period_end
    ? new Date(sub.current_period_end).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' })
    : '—'

  const totalWon = (myWinnings || []).reduce((sum: number, w: { prize_amount: number }) => sum + (w.prize_amount || 0), 0)

  return (
    <div>
      <h1 className="font-head text-3xl font-extrabold mb-1">Good to see you, {profile?.full_name?.split(' ')[0]} 👋</h1>
      <p className="text-muted text-sm mb-8">Here's your platform summary</p>

      {/* Stats */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
        <StatCard
          label="Subscription"
          value={sub?.status === 'active' ? 'Active' : 'Inactive'}
          sub={`Renews ${renewalDate}`}
          color={sub?.status === 'active' ? 'var(--accent)' : 'var(--accent3)'}
        />
        <StatCard
          label="Draw Entries"
          value={`${(scores || []).length}/5`}
          sub="Scores entered"
        />
        <StatCard
          label="This Month"
          value={`${matchCount} match${matchCount !== 1 ? 'es' : ''}`}
          sub={matchCount >= 5 ? '🏆 Jackpot!' : matchCount >= 4 ? '🥈 4-Match!' : matchCount >= 3 ? '🥉 3-Match!' : 'Keep playing!'}
          color={matchCount >= 3 ? 'var(--gold)' : undefined}
        />
        <StatCard
          label="Total Won"
          value={`£${totalWon.toFixed(2)}`}
          sub="All time"
          color="var(--accent2)"
        />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-6">
        {/* Current Draw */}
        <Card>
          <div className="flex items-center justify-between mb-4">
            <div className="font-head text-base font-bold">{latestDraw?.month_label || 'Current Draw'}</div>
            <Badge variant="green">● Live</Badge>
          </div>
          <div className="text-xs text-muted mb-3">Drawn numbers this month:</div>
          <div className="flex gap-2 flex-wrap mb-4">
            {drawnNumbers.length > 0 ? drawnNumbers.map((n, i) => (
              <ScoreBall key={i} score={n} isMatch={myScoreValues.includes(n)} />
            )) : (
              <span className="text-sm text-muted">Draw not yet published</span>
            )}
          </div>
          <div className="bg-surface2 rounded-xl p-4">
            <div className="flex justify-between items-center mb-1">
              <span className="text-sm text-muted">Your matches:</span>
              <span className="font-head font-bold" style={{ color: matchCount >= 3 ? 'var(--gold)' : 'var(--text)' }}>
                {matchCount} / 5
              </span>
            </div>
            <ProgressBar
              value={(matchCount / 5) * 100}
              color={matchCount >= 5 ? 'var(--gold)' : matchCount >= 4 ? 'var(--accent2)' : 'var(--accent)'}
            />
            {matchCount >= 3 && (
              <div className="mt-2 text-xs text-gold font-semibold">🎉 You qualify for a prize! Check My Winnings.</div>
            )}
          </div>
        </Card>

        {/* Charity */}
        <Card>
          <div className="flex items-center justify-between mb-4">
            <div className="font-head text-base font-bold">Charity Impact</div>
            <Link href="/user/charity" className="text-xs text-accent hover:underline">View →</Link>
          </div>
          {sub?.charities ? (
            <>
              <div className="flex gap-3 items-center mb-4">
                <div className="w-10 h-10 rounded-xl flex items-center justify-center text-xl flex-shrink-0"
                  style={{ background: (sub.charities as { color: string }).color + '22' }}>❤️</div>
                <div>
                  <div className="font-semibold text-sm">{(sub.charities as { name: string }).name}</div>
                  <div className="text-xs text-muted">{(sub.charities as { cause: string }).cause}</div>
                </div>
              </div>
              <div className="flex justify-between text-sm mb-1">
                <span className="text-muted">Your contribution</span>
                <span className="text-accent font-semibold">{sub.charity_percentage}%</span>
              </div>
              <ProgressBar value={(sub.charity_percentage || 10) * 2} color={(sub.charities as { color: string }).color} />
              <div className="text-xs text-muted mt-2">
                £{charityAmount}/{sub.plan === 'yearly' ? 'year' : 'month'} going to {(sub.charities as { name: string }).name}
              </div>
            </>
          ) : (
            <div className="text-sm text-muted">
              No charity selected. <Link href="/user/charity" className="text-accent hover:underline">Choose one →</Link>
            </div>
          )}
        </Card>
      </div>

      {/* Recent Scores */}
      <Card>
        <div className="flex items-center justify-between mb-4">
          <div className="font-head text-base font-bold">My Scores</div>
          <Link href="/user/scores">
            <span className="text-xs text-accent border border-accent/30 rounded-lg px-3 py-1.5 hover:bg-accent/10 transition-all cursor-pointer">+ Add Score</span>
          </Link>
        </div>
        {(scores || []).length === 0 ? (
          <div className="text-center py-8">
            <div className="text-4xl mb-2">⛳</div>
            <p className="text-muted text-sm">No scores yet.</p>
            <Link href="/user/scores" className="text-accent text-sm hover:underline mt-1 block">Add your first score →</Link>
          </div>
        ) : (
          <div className="space-y-2">
            {(scores || []).slice(0, 3).map((sc: { id: string; score: number; played_date: string }) => (
              <div key={sc.id} className="flex items-center gap-3 p-3 bg-surface2 rounded-xl border border-border">
                <ScoreBall score={sc.score} isMatch={drawnNumbers.includes(sc.score)} size={44} />
                <div className="flex-1">
                  <div className="font-semibold text-sm">{sc.score} Stableford pts</div>
                  <div className="text-xs text-muted">{new Date(sc.played_date).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' })}</div>
                </div>
                {drawnNumbers.includes(sc.score) && <Badge variant="green">Match ✓</Badge>}
              </div>
            ))}
            {(scores || []).length > 3 && (
              <Link href="/user/scores" className="text-xs text-muted hover:text-text block text-center pt-1">View all scores →</Link>
            )}
          </div>
        )}
      </Card>

      {!sub && (
        <div className="mt-6 bg-accent/8 border border-accent/25 rounded-2xl p-6 flex items-center justify-between">
          <div>
            <div className="font-head font-bold mb-1">No active subscription</div>
            <div className="text-sm text-muted">Subscribe to enter the monthly draw and support your charity.</div>
          </div>
          <Link href="/subscribe">
            <span className="bg-accent text-bg font-bold px-5 py-2.5 rounded-xl text-sm cursor-pointer hover:brightness-110 transition-all">Subscribe Now →</span>
          </Link>
        </div>
      )}
    </div>
  )
}
