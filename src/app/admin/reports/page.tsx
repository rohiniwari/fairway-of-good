import { createClient } from '@/lib/supabase/server'
import { StatCard, Card } from '@/components/ui'

export default async function AdminReportsPage() {
  const supabase = createClient()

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
    supabase.from('charity_contributions').select('amount, period_month'),
  ])

  const monthlyCount = (subs || []).filter((s: { plan: string; status: string }) => s.plan === 'monthly' && s.status === 'active').length
  const yearlyCount = (subs || []).filter((s: { plan: string; status: string }) => s.plan === 'yearly' && s.status === 'active').length
  const totalPaid = (winners || []).filter((w: { status: string }) => w.status === 'paid').reduce((sum: number, w: { prize_amount: number }) => sum + w.prize_amount, 0)
  const totalCharityRaised = (contributions || []).reduce((sum: number, c: { amount: number }) => sum + c.amount, 0)
  const maxTotal = Math.max(...(charities || []).map((c: { total_raised: number }) => c.total_raised || 0), 1)

  return (
    <div>
      <h1 className="font-head text-3xl font-extrabold mb-1">Reports & Analytics</h1>
      <p className="text-muted text-sm mb-8">Platform performance overview</p>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
        <StatCard label="Total Users" value={totalUsers || 0} />
        <StatCard label="Active Subscribers" value={activeUsers || 0} color="var(--accent)" />
        <StatCard label="Total Prizes Paid" value={`£${totalPaid.toFixed(0)}`} color="var(--gold)" />
        <StatCard label="Total Charity Raised" value={`£${totalCharityRaised.toFixed(0)}`} color="var(--accent2)" />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-6">
        {/* Subscription Breakdown */}
        <Card>
          <div className="font-head text-sm font-bold mb-5">Subscription Breakdown</div>
          {[
            ['Monthly Active', monthlyCount, 'var(--accent2)', (monthlyCount / Math.max(monthlyCount + yearlyCount, 1)) * 100],
            ['Yearly Active', yearlyCount, 'var(--accent)', (yearlyCount / Math.max(monthlyCount + yearlyCount, 1)) * 100],
            ['Total Active', activeUsers || 0, 'var(--gold)', 100],
            ['Lapsed/Cancelled', (totalUsers || 0) - (activeUsers || 0), 'var(--accent3)', ((totalUsers || 0) - (activeUsers || 0)) / Math.max(totalUsers || 1, 1) * 100],
          ].map(([label, val, color, pct]) => (
            <div key={String(label)} className="mb-4">
              <div className="flex justify-between text-sm mb-1.5">
                <span className="text-muted">{label}</span>
                <span className="font-head font-bold" style={{ color: String(color) }}>{String(val)}</span>
              </div>
              <div className="w-full bg-surface2 rounded-full h-1.5">
                <div className="h-1.5 rounded-full transition-all duration-700" style={{ width: `${pct}%`, background: String(color) }} />
              </div>
            </div>
          ))}
        </Card>

        {/* Charity Distribution */}
        <Card>
          <div className="font-head text-sm font-bold mb-5">Charity Distribution</div>
          {(charities || []).map((c: { name: string; color: string; total_raised: number }) => (
            <div key={c.name} className="mb-4">
              <div className="flex justify-between text-sm mb-1.5">
                <div className="flex items-center gap-2">
                  <div className="w-2 h-2 rounded-full" style={{ background: c.color }} />
                  <span className="text-muted">{c.name.split(' ')[0]}</span>
                </div>
                <span className="font-head font-bold text-sm" style={{ color: c.color }}>£{(c.total_raised || 0).toLocaleString()}</span>
              </div>
              <div className="w-full bg-surface2 rounded-full h-1.5">
                <div className="h-1.5 rounded-full" style={{ width: `${((c.total_raised || 0) / maxTotal) * 100}%`, background: c.color }} />
              </div>
            </div>
          ))}
        </Card>
      </div>

      {/* Draw Stats Table */}
      <Card>
        <div className="font-head text-sm font-bold mb-4">Draw Performance</div>
        {(!draws || draws.length === 0) ? (
          <div className="text-center text-muted text-sm py-6">No published draws yet.</div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b border-border">
                  {['Month', 'Prize Pool', '5-Match Pool', '4-Match Pool', '3-Match Pool', 'Status'].map(h => (
                    <th key={h} className="text-left text-xs text-muted uppercase tracking-widest py-3 px-4">{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {(draws || []).map((draw: { month_label: string; prize_pool: number; status: string }) => (
                  <tr key={draw.month_label} className="border-b border-border/50 hover:bg-surface2/40">
                    <td className="py-3 px-4 font-semibold text-sm">{draw.month_label}</td>
                    <td className="py-3 px-4 text-gold font-head font-bold text-sm">£{(draw.prize_pool || 0).toFixed(0)}</td>
                    <td className="py-3 px-4 text-sm">£{((draw.prize_pool || 0) * 0.4).toFixed(0)}</td>
                    <td className="py-3 px-4 text-sm">£{((draw.prize_pool || 0) * 0.35).toFixed(0)}</td>
                    <td className="py-3 px-4 text-sm">£{((draw.prize_pool || 0) * 0.25).toFixed(0)}</td>
                    <td className="py-3 px-4">
                      <span className="text-xs bg-accent/10 text-accent border border-accent/25 rounded-full px-2 py-0.5">{draw.status}</span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </Card>

      {/* Winner Breakdown */}
      <Card className="mt-6">
        <div className="font-head text-sm font-bold mb-4">Winner Breakdown</div>
        <div className="grid grid-cols-3 gap-4">
          {[
            ['5-Match Jackpot', (winners || []).filter((w: { match_type: string }) => w.match_type === '5_match').length, 'var(--gold)'],
            ['4-Match Winners', (winners || []).filter((w: { match_type: string }) => w.match_type === '4_match').length, 'var(--accent2)'],
            ['3-Match Winners', (winners || []).filter((w: { match_type: string }) => w.match_type === '3_match').length, 'var(--accent)'],
          ].map(([label, val, color]) => (
            <div key={String(label)} className="bg-surface2 rounded-xl p-5 text-center">
              <div className="font-head text-3xl font-extrabold mb-1" style={{ color: String(color) }}>{String(val)}</div>
              <div className="text-xs text-muted">{label}</div>
            </div>
          ))}
        </div>
      </Card>
    </div>
  )
}
