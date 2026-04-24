'use client'
import { useState, useEffect } from 'react'
import { Button, Card, Badge, Spinner } from '@/components/ui'

type Winner = {
  id: string; match_type: string; prize_amount: number; status: string
  proof_url: string | null; proof_submitted_at: string | null
  draws: { month_label: string }
}

export default function WinnersPage() {
  const [winners, setWinners] = useState<Winner[]>([])
  const [loading, setLoading] = useState(true)
  const [uploading, setUploading] = useState<string | null>(null)
  const [toast, setToast] = useState('')

  const showToast = (msg: string) => { setToast(msg); setTimeout(() => setToast(''), 3000) }

  useEffect(() => {
    fetch('/api/winners/proof')
      .then(r => r.json())
      .then(d => setWinners(d.winners || []))
      .finally(() => setLoading(false))
  }, [])

  const handleUpload = async (winnerId: string, file: File) => {
    setUploading(winnerId)
    const fd = new FormData()
    fd.append('proof', file)
    fd.append('winner_id', winnerId)
    const res = await fetch('/api/winners/proof', { method: 'POST', body: fd })
    setUploading(null)
    if (res.ok) {
      showToast('Proof uploaded! Our team will verify shortly.')
      setWinners(prev => prev.map(w => w.id === winnerId ? { ...w, proof_submitted_at: new Date().toISOString() } : w))
    } else {
      showToast('Upload failed. Please try again.')
    }
  }

  const matchLabel = (t: string) => t === '5_match' ? '5-Number Match' : t === '4_match' ? '4-Number Match' : '3-Number Match'
  const statusVariant = (s: string): 'gold' | 'green' | 'blue' | 'red' | 'gray' => {
    if (s === 'pending') return 'gold'
    if (s === 'approved') return 'green'
    if (s === 'paid') return 'blue'
    if (s === 'rejected') return 'red'
    return 'gray'
  }

  const totalWon = winners.filter(w => w.status !== 'rejected').reduce((sum, w) => sum + w.prize_amount, 0)

  return (
    <div>
      <h1 className="font-head text-3xl font-extrabold mb-1">My Winnings</h1>
      <p className="text-muted text-sm mb-8">Track your prizes and submit verification proof</p>

      {loading ? (
        <div className="flex items-center gap-2 p-8 justify-center"><Spinner /><span className="text-muted text-sm">Loading…</span></div>
      ) : winners.length === 0 ? (
        <Card className="text-center py-12">
          <div className="text-5xl mb-3">🏆</div>
          <div className="font-head text-xl font-bold mb-2">No winnings yet</div>
          <p className="text-muted text-sm">Keep entering scores — your win could be next month!</p>
        </Card>
      ) : (
        <>
          <div className="grid grid-cols-2 gap-4 mb-6">
            <div className="bg-surface border border-border rounded-xl p-5">
              <div className="text-xs text-muted uppercase tracking-widest mb-2">Total Won</div>
              <div className="font-head text-3xl font-extrabold text-gold">£{totalWon.toFixed(2)}</div>
            </div>
            <div className="bg-surface border border-border rounded-xl p-5">
              <div className="text-xs text-muted uppercase tracking-widest mb-2">Prizes</div>
              <div className="font-head text-3xl font-extrabold">{winners.length}</div>
              <div className="text-xs text-muted mt-1">{winners.filter(w => w.status === 'paid').length} paid out</div>
            </div>
          </div>

          <div className="space-y-4">
            {winners.map(w => (
              <Card key={w.id} style={{ borderColor: w.status === 'paid' ? 'var(--accent2)' : w.status === 'approved' ? 'var(--accent)' : 'var(--border)' }}>
                <div className="flex items-start justify-between mb-4">
                  <div>
                    <div className="font-head text-lg font-bold">{w.draws?.month_label}</div>
                    <div className="text-sm text-muted">{matchLabel(w.match_type)}</div>
                  </div>
                  <Badge variant={statusVariant(w.status)} className="capitalize">{w.status}</Badge>
                </div>

                <div className="font-head text-3xl font-extrabold text-gold mb-4">£{w.prize_amount.toFixed(2)}</div>

                {w.status === 'pending' && !w.proof_submitted_at && (
                  <div className="bg-gold/8 border border-gold/25 rounded-xl p-4 mb-4">
                    <div className="font-semibold text-sm mb-1">⚠️ Proof Required</div>
                    <p className="text-muted text-xs mb-3">Upload a screenshot of your scores from your golf platform to verify your win.</p>
                    <label className="cursor-pointer">
                      <Button variant="primary" size="sm" loading={uploading === w.id}>
                        {uploading === w.id ? 'Uploading…' : '↑ Upload Proof Screenshot'}
                      </Button>
                      <input
                        type="file"
                        accept="image/*,.pdf"
                        className="hidden"
                        onChange={e => { if (e.target.files?.[0]) handleUpload(w.id, e.target.files[0]) }}
                      />
                    </label>
                  </div>
                )}

                {w.proof_submitted_at && w.status === 'pending' && (
                  <div className="bg-accent/8 border border-accent/20 rounded-xl p-3 text-sm text-accent">
                    ✓ Proof submitted — awaiting admin review
                  </div>
                )}

                {w.status === 'approved' && (
                  <div className="bg-accent/8 border border-accent/20 rounded-xl p-3 text-sm">
                    ✅ Verified! Payment is being processed (3–5 business days).
                  </div>
                )}

                {w.status === 'paid' && (
                  <div className="bg-accent2/8 border border-accent2/20 rounded-xl p-3 text-sm text-accent2">
                    💰 Paid! Funds transferred to your account.
                  </div>
                )}

                {w.status === 'rejected' && (
                  <div className="bg-accent3/8 border border-accent3/20 rounded-xl p-3 text-sm text-accent3">
                    ❌ Submission rejected. Please contact support if you believe this is an error.
                  </div>
                )}
              </Card>
            ))}
          </div>
        </>
      )}

      {toast && (
        <div className="fixed bottom-6 right-6 bg-surface border border-accent/40 rounded-xl px-5 py-3 text-sm animate-slide-in shadow-2xl">
          ✅ {toast}
        </div>
      )}
    </div>
  )
}
