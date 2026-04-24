'use client'
import { useState, useEffect, useCallback } from 'react'
import { Button, Card, Badge, ScoreBall, Modal, Input, Spinner } from '@/components/ui'

type Score = { id: string; score: number; played_date: string }

export default function ScoresPage() {
  const [scores, setScores] = useState<Score[]>([])
  const [loading, setLoading] = useState(true)
  const [showModal, setShowModal] = useState(false)
  const [editing, setEditing] = useState<Score | null>(null)
  const [form, setForm] = useState({ score: '', date: '' })
  const [formError, setFormError] = useState('')
  const [saving, setSaving] = useState(false)
  const [toast, setToast] = useState('')
  const [drawnNumbers, setDrawnNumbers] = useState<number[]>([])

  const fetchScores = useCallback(async () => {
    setLoading(true)
    const res = await fetch('/api/scores')
    const data = await res.json()
    setScores(data.scores || [])
    setLoading(false)
  }, [])

  useEffect(() => {
    fetchScores()
    // Fetch current draw
    fetch('/api/draws')
      .then(r => r.json())
      .then(d => { if (d.draws?.[0]?.drawn_numbers) setDrawnNumbers(d.draws[0].drawn_numbers) })
  }, [fetchScores])

  const showToast = (msg: string) => { setToast(msg); setTimeout(() => setToast(''), 3000) }

  const openAdd = () => {
    setEditing(null); setForm({ score: '', date: '' }); setFormError(''); setShowModal(true)
  }
  const openEdit = (sc: Score) => {
    setEditing(sc); setForm({ score: String(sc.score), date: sc.played_date }); setFormError(''); setShowModal(true)
  }

  const handleSave = async () => {
    setFormError('')
    const s = parseInt(form.score)
    if (!form.score || isNaN(s) || s < 1 || s > 45) { setFormError('Score must be between 1 and 45'); return }
    if (!form.date) { setFormError('Date is required'); return }

    setSaving(true)
    try {
      let res
      if (editing) {
        res = await fetch(`/api/scores/${editing.id}`, {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ score: s, played_date: form.date }),
        })
      } else {
        res = await fetch('/api/scores', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ score: s, played_date: form.date }),
        })
      }
      const data = await res.json()
      if (!res.ok) { setFormError(data.error || 'Error saving score'); setSaving(false); return }
      setShowModal(false)
      fetchScores()
      showToast(editing ? 'Score updated!' : 'Score added!')
    } finally {
      setSaving(false)
    }
  }

  const handleDelete = async (id: string) => {
    if (!confirm('Delete this score?')) return
    await fetch(`/api/scores/${id}`, { method: 'DELETE' })
    fetchScores()
    showToast('Score deleted.')
  }

  const matchCount = scores.filter(s => drawnNumbers.includes(s.score)).length

  return (
    <div>
      <h1 className="font-head text-3xl font-extrabold mb-1">My Scores</h1>
      <p className="text-muted text-sm mb-8">Stableford format · 1–45 · Last 5 retained · One per date</p>

      {/* Draw Numbers Banner */}
      {drawnNumbers.length > 0 && (
        <Card className="mb-6 border-accent/20 bg-accent/4">
          <div className="font-head text-sm font-bold mb-3">This Month's Drawn Numbers</div>
          <div className="flex gap-2 flex-wrap mb-2">
            {drawnNumbers.map((n, i) => (
              <ScoreBall key={i} score={n} isMatch size={44} />
            ))}
          </div>
          <div className="text-xs text-muted">Your scores matching these numbers count as draw matches</div>
        </Card>
      )}

      <div className="flex items-center justify-between mb-4">
        <div className="text-sm text-muted">{scores.length} of 5 slots used</div>
        <Button variant="primary" size="sm" onClick={openAdd}>+ Add Score</Button>
      </div>

      {scores.length >= 5 && (
        <div className="bg-gold/8 border border-gold/25 rounded-xl p-3 mb-4 text-sm text-gold">
          ⚠️ You have 5 scores. Adding a new one will automatically replace the oldest.
        </div>
      )}

      {loading ? (
        <div className="flex items-center gap-2 p-8 justify-center"><Spinner /><span className="text-muted text-sm">Loading…</span></div>
      ) : scores.length === 0 ? (
        <Card className="text-center py-12">
          <div className="text-5xl mb-3">⛳</div>
          <div className="font-head text-xl font-bold mb-2">No scores yet</div>
          <p className="text-muted text-sm mb-4">Start entering your Stableford scores to participate in monthly draws</p>
          <Button variant="primary" onClick={openAdd}>Add First Score</Button>
        </Card>
      ) : (
        <div className="space-y-2">
          {scores.map((sc, i) => (
            <div key={sc.id} className="flex items-center gap-3 p-4 bg-surface border border-border rounded-xl hover:border-border/80 transition-all">
              <div className="text-xs text-muted font-head font-bold w-5">#{i + 1}</div>
              <ScoreBall score={sc.score} isMatch={drawnNumbers.includes(sc.score)} />
              <div className="flex-1">
                <div className="font-semibold">{sc.score} Stableford pts</div>
                <div className="text-xs text-muted">
                  {new Date(sc.played_date).toLocaleDateString('en-GB', { weekday: 'short', day: 'numeric', month: 'long', year: 'numeric' })}
                </div>
              </div>
              {drawnNumbers.includes(sc.score) && <Badge variant="green">Draw Match ✓</Badge>}
              {i === scores.length - 1 && scores.length === 5 && <Badge variant="gray">Oldest</Badge>}
              <div className="flex gap-1">
                <button onClick={() => openEdit(sc)} className="p-2 text-muted hover:text-text transition-colors rounded-lg hover:bg-surface2">✏️</button>
                <button onClick={() => handleDelete(sc.id)} className="p-2 text-muted hover:text-accent3 transition-colors rounded-lg hover:bg-surface2">🗑️</button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Match Summary */}
      {scores.length > 0 && drawnNumbers.length > 0 && (
        <Card className="mt-6">
          <div className="font-head text-sm font-bold mb-3">Match Summary</div>
          <div className="flex justify-between items-center mb-2">
            <span className="text-muted text-sm">Matched numbers</span>
            <span className="font-head font-bold text-xl" style={{ color: matchCount >= 3 ? 'var(--gold)' : 'var(--text)' }}>
              {matchCount} / 5
            </span>
          </div>
          <div className="w-full bg-surface2 rounded-full h-2 mb-3">
            <div className="h-2 rounded-full transition-all duration-500"
              style={{
                width: `${(matchCount / 5) * 100}%`,
                background: matchCount >= 5 ? 'var(--gold)' : matchCount >= 4 ? 'var(--accent2)' : 'var(--accent)',
              }}
            />
          </div>
          <div className="text-sm text-muted">
            {matchCount >= 5 ? '🏆 JACKPOT — You matched all 5!'
              : matchCount >= 4 ? '🥈 4-Match — You qualify for a prize!'
              : matchCount >= 3 ? '🥉 3-Match — You qualify for a prize!'
              : matchCount > 0 ? `${3 - matchCount} more match${3 - matchCount !== 1 ? 'es' : ''} needed for a prize`
              : 'Enter scores to participate in the draw'}
          </div>
        </Card>
      )}

      {/* Score Modal */}
      <Modal
        open={showModal}
        onClose={() => setShowModal(false)}
        title={editing ? 'Edit Score' : 'Add New Score'}
        subtitle="Stableford format · Range: 1–45"
      >
        <div className="space-y-4">
          <Input
            label="Score (1–45)"
            type="number"
            min={1} max={45}
            placeholder="e.g. 32"
            value={form.score}
            onChange={(e: React.ChangeEvent<HTMLInputElement>) => setForm(p => ({ ...p, score: e.target.value }))}
          />
          <Input
            label="Date Played"
            type="date"
            value={form.date}
            max={new Date().toISOString().split('T')[0]}
            onChange={(e: React.ChangeEvent<HTMLInputElement>) => setForm(p => ({ ...p, date: e.target.value }))}
          />
          {formError && (
            <div className="bg-accent3/10 border border-accent3/30 rounded-xl p-3 text-sm text-accent3">⚠️ {formError}</div>
          )}
          <div className="grid grid-cols-2 gap-3 pt-1">
            <Button variant="secondary" onClick={() => setShowModal(false)}>Cancel</Button>
            <Button variant="primary" onClick={handleSave} loading={saving}>
              {editing ? 'Update Score' : 'Add Score'}
            </Button>
          </div>
        </div>
      </Modal>

      {/* Toast */}
      {toast && (
        <div className="fixed bottom-6 right-6 bg-surface border border-accent/40 rounded-xl px-5 py-3 text-sm animate-slide-in shadow-2xl">
          ✅ {toast}
        </div>
      )}
    </div>
  )
}
