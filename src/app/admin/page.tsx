import { createClient } from '@/lib/supabase/server'
import { StatCard, Card, Badge } from '@/components/ui'
import Link from 'next/link'

export default async function AdminOverviewPage() {
  const supabase = createClient()

  const [
    { count: totalUsers },
    { count: activeUsers },
    { data: subs },
    { data: pendingWinners },
    { data: recentDraws },
    { data: charities },
  ] = await Promise.all([
    supabase.from('profiles').select('*', { count: 'exact', head: true }),
    supabase.from('subscriptions').select('*', { count: 'exact', head: true }).eq('status', 'active'),
    supabase.from('subscriptions').select('plan, status'),
    supabase.from('winners').select('id').eq('status', 'pending'),
    supabase.from('draws').select('*').order('draw_date', { ascending: false }).limit(3),
    supabase.from('charities').select('name, color, total_raised').eq('is_active', true),
  ])

  const monthlyCount = (subs || []).filter((s: { plan: string; status: string }) => s.plan === 'monthly' && s.status === 'active').length
  const yearlyCount = (subs || []).filter((s: { plan: string; status: string }) => s.plan === 'yearly' && s.status === 'active').length
  const prizePool = (monthlyCount * 9.99 * 0.6 + yearlyCount * (89.99 / 12) * 0.6).toFixed(0)
  const charityTotal = (monthlyCount * 9.99 * 0.15 + yearlyCount * (89.99 / 12) * 0.15).toFixed(0)

  return (
    <div>
      <h1 className="font-head text-3xl font-extrabold mb-1">Admin Overview</h1>
      <p className="text-muted text-sm mb-8">Platform-wide statistics</p>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
        <StatCard label="Total Users" value={totalUsers || 0} />
        <StatCard label="Prize Pool" value={`£${prizePool}`} color="var(--gold)" sub="This month" />
        <StatCard label="Charity This Month" value={`£${charityTotal}`} color="var(--accent2)" />
        <StatCard label="Pending Verifications" value={pendingWinners?.length || 0}
          color={(pendingWinners?.length || 0) > 0 ? 'var(--accent3)' : 'var(--accent)'} sub="Need review" />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-6">
        <Card>
          <div className="font-head text-sm font-bold mb-4">Subscription Breakdown</div>
          {[
            ['Monthly Active', monthlyCount, 'var(--accent2)'],
            ['Yearly Active', yearlyCount, 'var(--accent)'],
            ['Total Active', activeUsers || 0, 'var(--gold)'],
          ].map(([label, val, color]) => (
            <div key={String(label)} className="flex items-center justify-between mb-3">
              <div className="flex items-center gap-2 text-sm">
                <div className="w-2 h-2 rounded-full" style={{ background: String(color) }} />
                {label}
              </div>
              <span className="font-head font-bold" style={{ color: String(color) }}>{String(val)}</span>
            </div>
          ))}
        </Card>

        <Card>
          <div className="font-head text-sm font-bold mb-4">Charity Totals</div>
          {(charities || []).map((c: { name: string; color: string; total_raised: number }) => (
            <div key={c.name} className="flex items-center justify-between mb-3">
              <div className="flex items-center gap-2 text-sm">
                <div className="w-2 h-2 rounded-full" style={{ background: c.color }} />
                {c.name.split(' ')[0]}
              </div>
              <span className="font-head font-bold text-sm" style={{ color: c.color }}>
                £{(c.total_raised || 0).toLocaleString()}
              </span>
            </div>
          ))}
        </Card>
      </div>

      {/* Recent Draws */}
      <Card>
        <div className="flex items-center justify-between mb-4">
          <div className="font-head text-sm font-bold">Recent Draws</div>
          <Link href="/admin/draws" className="text-xs text-accent hover:underline">Manage →</Link>
        </div>
        {(!recentDraws || recentDraws.length === 0) ? (
          <div className="text-sm text-muted py-4 text-center">No draws yet. <Link href="/admin/draws" className="text-accent hover:underline">Create one →</Link></div>
        ) : (
          <div className="space-y-3">
            {(recentDraws || []).map((draw: { id: string; month_label: string; drawn_numbers: number[]; prize_pool: number; status: string }) => (
              <div key={draw.id} className="flex items-center justify-between p-3 bg-surface2 rounded-xl">
                <div>
                  <div className="font-semibold text-sm">{draw.month_label}</div>
                  <div className="flex gap-1 mt-1">
                    {(draw.drawn_numbers || []).map((n: number, i: number) => (
                      <span key={i} className="text-xs bg-surface border border-border rounded px-1.5 py-0.5 font-head font-bold">{n}</span>
                    ))}
                    {(!draw.drawn_numbers || draw.drawn_numbers.length === 0) && <span className="text-xs text-muted">Not drawn yet</span>}
                  </div>
                </div>
                <div className="text-right">
                  <div className="font-head font-bold text-sm text-gold">£{(draw.prize_pool || 0).toFixed(0)}</div>
                  <Badge variant={draw.status === 'published' ? 'green' : draw.status === 'simulated' ? 'blue' : 'gray'}>
                    {draw.status}
                  </Badge>
                </div>
              </div>
            ))}
          </div>
        )}
      </Card>

      {(pendingWinners?.length || 0) > 0 && (
        <div className="mt-4 bg-accent3/8 border border-accent3/25 rounded-2xl p-5 flex items-center justify-between">
          <div>
            <div className="font-head font-bold mb-0.5">⚠️ {pendingWinners?.length} winner{(pendingWinners?.length || 0) > 1 ? 's' : ''} awaiting verification</div>
            <div className="text-sm text-muted">Review and approve or reject winner submissions.</div>
          </div>
          <Link href="/admin/winners">
            <span className="bg-accent3 text-bg font-bold px-4 py-2 rounded-xl text-sm cursor-pointer">Review Now →</span>
          </Link>
        </div>
      )}
    </div>
  )
}
