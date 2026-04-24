'use client'
import { useState, useEffect } from 'react'
import { Button, Card, Badge, Avatar, StatCard, Spinner } from '@/components/ui'

type Winner = {
  id: string; match_type: string; prize_amount: number; status: string
  admin_notes: string | null; proof_url: string | null
  proof_submitted_at: string | null; paid_at: string | null; created_at: string
  profiles: { full_name: string; email: string }
  draws: { month_label: string; drawn_numbers: number[] }
}

export default function AdminWinnersPage() {
  const [winners, setWinners] = useState<Winner[]>([])
  const [loading, setLoading] = useState(true)
  const [filter, setFilter] = useState('all')
  const [updating, setUpdating] = useState<string | null>(null)
  const [toast, setToast] = useState('')

  const showToast = (msg: string) => { setToast(msg); setTimeout(() => setToast(''), 3000) }

  const fetchWinners = async () => {
    setLoading(true)
    const res = await fetch('/api/admin/winners')
    const data = await res.json()
    setWinners(data.winners || [])
    setLoading(false)
  }

  useEffect(() => { fetchWinners() }, [])

  const updateStatus = async (id: string, status: string, notes?: string) => {
    setUpdating(id)
    const res = await fetch('/api/admin/winners', {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ winner_id: id, status, admin_notes: notes }),
    })
    setUpdating(null)
    if (res.ok) {
      showToast(`Status updated to ${status}`)
      fetchWinners()
    }
  }

  const matchLabel = (t: string) => t === '5_match' ? '5-Match Jackpot' : t === '4_match' ? '4-Match' : '3-Match'
  const statusVariant = (s: string): 'gold' | 'green' | 'blue' | 'red' | 'gray' => {
    const map: Record<string, 'gold' | 'green' | 'blue' | 'red' | 'gray'> = { pending: 'gold', approved: 'green', paid: 'blue', rejected: 'red' }
    return map[s] || 'gray'
  }

  const filtered = filter === 'all' ? winners : winners.filter(w => w.status === filter)

  return (
    <div>
      <h1 className="font-head text-3xl font-extrabold mb-1">Winner Verification</h1>
      <p className="text-muted text-sm mb-8">Review submissions, approve/reject, and track payouts</p>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
        {[
          ['Pending', winners.filter(w => w.status === 'pending').length, 'var(--gold)'],
          ['Approved', winners.filter(w => w.status === 'approved').length, 'var(--accent)'],
          ['Paid', winners.filter(w => w.status === 'paid').length, 'var(--accent2)'],
          ['Rejected', winners.filter(w => w.status === 'rejected').length, 'var(--accent3)'],
        ].map(([l, v, c]) => (
          <StatCard key={String(l)} label={String(l)} value={String(v)} color={String(c)} />
        ))}
      </div>

      {/* Filter tabs */}
      <div className="flex gap-2 mb-5 bg-surface2 rounded-xl p-1.5 w-fit">
        {['all', 'pending', 'approved', 'paid', 'rejected'].map(f => (
          <button
            key={f}
            onClick={() => setFilter(f)}
            className={`px-4 py-1.5 rounded-lg text-sm font-medium transition-all capitalize ${filter === f ? 'bg-surface text-text' : 'text-muted hover:text-text'}`}
          >
            {f}
          </button>
        ))}
      </div>

      {loading ? (
        <div className="flex justify-center py-12"><Spinner /></div>
      ) : filtered.length === 0 ? (
        <Card className="text-center py-10">
          <div className="text-muted text-sm">No {filter === 'all' ? '' : filter} submissions.</div>
        </Card>
      ) : (
        <div className="space-y-4">
          {filtered.map(w => (
            <Card key={w.id} style={{ borderColor: w.status === 'pending' ? 'var(--gold)' : 'var(--border)' }}>
              <div className="flex items-start justify-between mb-4">
                <div className="flex items-center gap-3">
                  <Avatar name={w.profiles?.full_name || '?'} size={40} />
                  <div>
                    <div className="font-semibold">{w.profiles?.full_name}</div>
                    <div className="text-xs text-muted">{w.profiles?.email}</div>
                  </div>
                </div>
                <Badge variant={statusVariant(w.status)} className="capitalize">{w.status}</Badge>
              </div>

              <div className="grid grid-cols-3 gap-3 mb-4">
                <div className="bg-surface2 rounded-xl p-3 text-center">
                  <div className="text-xs text-muted mb-1">Draw</div>
                  <div className="text-sm font-semibold">{w.draws?.month_label}</div>
                </div>
                <div className="bg-surface2 rounded-xl p-3 text-center">
                  <div className="text-xs text-muted mb-1">Match</div>
                  <div className="text-sm font-semibold text-gold">{matchLabel(w.match_type)}</div>
                </div>
                <div className="bg-surface2 rounded-xl p-3 text-center">
                  <div className="text-xs text-muted mb-1">Prize</div>
                  <div className="font-head font-bold text-accent">£{w.prize_amount?.toFixed(2)}</div>
                </div>
              </div>

              {w.proof_url ? (
                <div className="mb-4">
                  <div className="text-xs text-muted mb-1.5">Proof submitted {w.proof_submitted_at ? new Date(w.proof_submitted_at).toLocaleDateString('en-GB') : ''}</div>
                  <a href={w.proof_url} target="_blank" rel="noopener noreferrer" className="text-accent text-sm hover:underline">
                    🔗 View proof document →
                  </a>
                </div>
              ) : (
                <div className="mb-4 text-xs text-muted">⚠️ No proof submitted yet</div>
              )}

              {w.status === 'pending' && (
                <div className="flex gap-2">
                  <Button variant="primary" size="sm" loading={updating === w.id}
                    onClick={() => updateStatus(w.id, 'approved')}>✓ Approve</Button>
                  <Button variant="danger" size="sm" loading={updating === w.id}
                    onClick={() => updateStatus(w.id, 'rejected')}>✕ Reject</Button>
                </div>
              )}
              {w.status === 'approved' && (
                <Button variant="outline" size="sm" loading={updating === w.id}
                  onClick={() => updateStatus(w.id, 'paid')}>💰 Mark as Paid</Button>
              )}
              {w.status === 'paid' && (
                <div className="text-xs text-accent2">✓ Paid {w.paid_at ? new Date(w.paid_at).toLocaleDateString('en-GB') : ''}</div>
              )}
            </Card>
          ))}
        </div>
      )}

      {toast && (
        <div className="fixed bottom-6 right-6 bg-surface border border-accent/40 rounded-xl px-5 py-3 text-sm animate-slide-in shadow-2xl">✅ {toast}</div>
      )}
    </div>
  )
}
