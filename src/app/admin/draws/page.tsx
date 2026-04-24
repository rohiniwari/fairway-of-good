'use client'
import { useState, useEffect } from 'react'
import { Button, Card, Badge, StatCard, Select, Spinner } from '@/components/ui'

type Draw = {
  id: string; month_label: string; draw_date: string; mode: string
  drawn_numbers: number[]; status: string; prize_pool: number
  jackpot_amount: number; jackpot_rollover: boolean
  five_match_pool: number; four_match_pool: number; three_match_pool: number
}

export default function AdminDrawsPage() {
  const [draws, setDraws] = useState<Draw[]>([])
  const [loading, setLoading] = useState(true)
  const [mode, setMode] = useState('random')
  const [simulating, setSimulating] = useState(false)
  const [publishing, setPublishing] = useState(false)
  const [drawnNumbers, setDrawnNumbers] = useState<number[]>([])
  const [published, setPublished] = useState(false)
  const [jackpotAmount, setJackpotAmount] = useState(0)
  const [toast, setToast] = useState('')
  const [activeDraw, setActiveDraw] = useState<Draw | null>(null)
  const [showCreateForm, setShowCreateForm] = useState(false)
  const [newDrawForm, setNewDrawForm] = useState({ month_label: '', draw_date: '' })

  const showToast = (msg: string) => { setToast(msg); setTimeout(() => setToast(''), 3500) }

  const fetchDraws = async () => {
    setLoading(true)
    const res = await fetch('/api/admin/draws')
    const data = await res.json()
    setDraws(data.draws || [])
    setLoading(false)
  }

  useEffect(() => { fetchDraws() }, [])

  const handleSimulate = async () => {
    if (!activeDraw) { showToast('Select a draw first'); return }
    setSimulating(true); setDrawnNumbers([]); setPublished(false)
    for (let i = 0; i < 5; i++) {
      await new Promise(r => setTimeout(r, 450))
      setDrawnNumbers(prev => [...prev, 0]) // placeholder
    }
    const res = await fetch('/api/admin/draws/simulate', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ draw_id: activeDraw.id, mode }),
    })
    const data = await res.json()
    setDrawnNumbers(data.drawn_numbers || [])
    setSimulating(false)
    showToast('Simulation complete! Review numbers and publish.')
    fetchDraws()
  }

  const handlePublish = async () => {
    if (!activeDraw || drawnNumbers.length < 5) { showToast('Run simulation first'); return }
    setPublishing(true)
    const res = await fetch('/api/admin/draws/publish', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ draw_id: activeDraw.id }),
    })
    const data = await res.json()
    setPublishing(false)
    if (res.ok) {
      setPublished(true)
      showToast(`Draw published! ${data.winners.five_match} jackpots, ${data.winners.four_match} 4-match, ${data.winners.three_match} 3-match`)
      fetchDraws()
    } else {
      showToast(data.error || 'Error publishing draw')
    }
  }

  const handleCreate = async () => {
    if (!newDrawForm.month_label || !newDrawForm.draw_date) return
    const res = await fetch('/api/admin/draws', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ ...newDrawForm, mode, jackpot_amount: jackpotAmount }),
    })
    if (res.ok) {
      showToast('Draw created!'); setShowCreateForm(false); fetchDraws()
    }
  }

  return (
    <div>
      <h1 className="font-head text-3xl font-extrabold mb-1">Draw Engine</h1>
      <p className="text-muted text-sm mb-8">Configure, simulate, and publish monthly draws</p>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-6">
        {/* Config Panel */}
        <Card>
          <div className="font-head text-sm font-bold mb-4">Draw Configuration</div>
          <div className="space-y-4 mb-5">
            <div>
              <label className="text-xs text-muted uppercase tracking-wider block mb-1.5">Active Draw</label>
              <select
                className="bg-surface2 border-2 border-border rounded-xl text-text text-sm px-4 py-3 outline-none focus:border-accent w-full"
                value={activeDraw?.id || ''}
                onChange={e => {
                  const d = draws.find(dr => dr.id === e.target.value)
                  setActiveDraw(d || null)
                  setDrawnNumbers(d?.drawn_numbers || [])
                  setPublished(d?.status === 'published')
                }}
              >
                <option value="">— Select a draw —</option>
                {draws.filter(d => d.status !== 'published').map(d => (
                  <option key={d.id} value={d.id}>{d.month_label}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="text-xs text-muted uppercase tracking-wider block mb-1.5">Draw Mode</label>
              <select className="bg-surface2 border-2 border-border rounded-xl text-text text-sm px-4 py-3 outline-none focus:border-accent w-full" value={mode} onChange={e => setMode(e.target.value)}>
                <option value="random">Random (Lottery-style)</option>
                <option value="weighted_most">Algorithmic — Weighted by most frequent scores</option>
                <option value="weighted_least">Algorithmic — Weighted by least frequent scores</option>
              </select>
            </div>
            <div>
              <label className="text-xs text-muted uppercase tracking-wider block mb-1.5">Jackpot Rollover Amount (£)</label>
              <input type="number" className="bg-surface2 border-2 border-border rounded-xl text-text text-sm px-4 py-3 outline-none focus:border-accent w-full" value={jackpotAmount} onChange={e => setJackpotAmount(+e.target.value)} />
            </div>
          </div>
          <Button variant="secondary" size="sm" onClick={() => setShowCreateForm(s => !s)}>
            + Create New Draw
          </Button>
          {showCreateForm && (
            <div className="mt-4 p-4 bg-surface2 rounded-xl space-y-3">
              <input className="bg-surface border-2 border-border rounded-xl text-text text-sm px-4 py-3 outline-none focus:border-accent w-full" placeholder="Month label (e.g. May 2026)" value={newDrawForm.month_label} onChange={e => setNewDrawForm(p => ({ ...p, month_label: e.target.value }))} />
              <input type="date" className="bg-surface border-2 border-border rounded-xl text-text text-sm px-4 py-3 outline-none focus:border-accent w-full" value={newDrawForm.draw_date} onChange={e => setNewDrawForm(p => ({ ...p, draw_date: e.target.value }))} />
              <Button variant="primary" size="sm" onClick={handleCreate}>Create Draw</Button>
            </div>
          )}
        </Card>

        {/* Simulate Panel */}
        <Card>
          <div className="font-head text-sm font-bold mb-4">Simulate & Publish</div>
          <div className="min-h-24 flex items-center justify-center mb-5">
            {drawnNumbers.length === 0 && !simulating ? (
              <div className="text-center">
                <div className="text-4xl mb-2">🎰</div>
                <div className="text-sm text-muted">Select a draw and simulate</div>
              </div>
            ) : (
              <div className="flex gap-3 flex-wrap justify-center">
                {[0, 1, 2, 3, 4].map(i => (
                  <div
                    key={i}
                    className={`w-14 h-14 rounded-full border-2 flex items-center justify-center font-head font-bold text-lg transition-all ${drawnNumbers[i] ? 'animate-ball-reveal bg-accent/12 border-accent text-accent' : 'bg-surface2 border-border text-muted opacity-30'}`}
                  >
                    {simulating && !drawnNumbers[i] ? <Spinner size={16} /> : (drawnNumbers[i] || '?')}
                  </div>
                ))}
              </div>
            )}
          </div>

          {published && (
            <div className="bg-accent/8 border border-accent/25 rounded-xl p-3 mb-4 text-center text-sm text-accent">
              ✅ Draw published for {activeDraw?.month_label}
            </div>
          )}

          <div className="grid grid-cols-2 gap-3">
            <Button variant="secondary" onClick={handleSimulate} loading={simulating} disabled={!activeDraw}>
              ↻ Simulate
            </Button>
            <Button variant="primary" onClick={handlePublish} loading={publishing}
              disabled={drawnNumbers.length < 5 || published || !activeDraw}>
              {published ? '✓ Published' : 'Publish Draw'}
            </Button>
          </div>
          {drawnNumbers.length >= 5 && !published && (
            <Button variant="ghost" className="w-full justify-center mt-2 text-xs" onClick={() => { setDrawnNumbers([]); setPublished(false) }}>
              ↺ Reset & Re-simulate
            </Button>
          )}
        </Card>
      </div>

      {/* Draw History Table */}
      <Card>
        <div className="font-head text-sm font-bold mb-4">All Draws</div>
        {loading ? (
          <div className="flex justify-center py-8"><Spinner /></div>
        ) : draws.length === 0 ? (
          <div className="text-center text-muted text-sm py-6">No draws yet. Create your first draw above.</div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b border-border">
                  {['Month', 'Numbers', 'Prize Pool', 'Status', 'Jackpot'].map(h => (
                    <th key={h} className="text-left text-xs text-muted uppercase tracking-widest py-3 px-4">{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {draws.map((draw) => (
                  <tr key={draw.id} className="border-b border-border/50 hover:bg-surface2/50 transition-colors">
                    <td className="py-3 px-4 font-semibold text-sm">{draw.month_label}</td>
                    <td className="py-3 px-4">
                      <div className="flex gap-1">
                        {(draw.drawn_numbers || []).map((n, i) => (
                          <span key={i} className="bg-surface2 border border-border rounded px-1.5 py-0.5 text-xs font-head font-bold">{n}</span>
                        ))}
                        {(!draw.drawn_numbers || draw.drawn_numbers.length === 0) && <span className="text-xs text-muted">—</span>}
                      </div>
                    </td>
                    <td className="py-3 px-4 text-gold font-head font-bold text-sm">
                      {draw.prize_pool ? `£${draw.prize_pool.toFixed(0)}` : '—'}
                    </td>
                    <td className="py-3 px-4">
                      <Badge variant={draw.status === 'published' ? 'green' : draw.status === 'simulated' ? 'blue' : 'gray'}>
                        {draw.status}
                      </Badge>
                    </td>
                    <td className="py-3 px-4 text-xs text-muted">
                      {draw.jackpot_rollover ? '→ Rolled over' : draw.jackpot_amount ? `£${draw.jackpot_amount}` : '—'}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </Card>

      {toast && (
        <div className="fixed bottom-6 right-6 bg-surface border border-accent/40 rounded-xl px-5 py-3 text-sm animate-slide-in shadow-2xl">
          ✅ {toast}
        </div>
      )}
    </div>
  )
}
