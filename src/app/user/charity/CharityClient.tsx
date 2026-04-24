'use client'
import { useState } from 'react'
import { Button, Card, Badge, ProgressBar } from '@/components/ui'

type Charity = {
  id: string; name: string; cause: string; description: string
  color: string; total_raised: number
  charity_events: { id: string; title: string; event_date: string }[]
}

export default function UserCharityClient({
  subscription, charities,
}: {
  subscription: { charity_id: string; charity_percentage: number; plan: string; charities: Charity } | null
  charities: Charity[]
}) {
  const [selectedId, setSelectedId] = useState(subscription?.charity_id || charities[0]?.id || '')
  const [pct, setPct] = useState(subscription?.charity_percentage || 10)
  const [donationAmount, setDonationAmount] = useState('')
  const [saving, setSaving] = useState(false)
  const [toast, setToast] = useState('')

  const showToast = (msg: string) => { setToast(msg); setTimeout(() => setToast(''), 3000) }
  const plan = subscription?.plan || 'monthly'
  const planFee = plan === 'yearly' ? 89.99 : 9.99
  const charityAmount = (planFee * pct / 100).toFixed(2)
  const selected = charities.find(c => c.id === selectedId) || charities[0]

  const handleSave = async () => {
    setSaving(true)
    const res = await fetch('/api/subscriptions/charity', {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ charity_id: selectedId, charity_percentage: pct }),
    })
    setSaving(false)
    if (res.ok) showToast('Charity preferences saved!')
    else showToast('Error saving. Please try again.')
  }

  const handleDonate = async () => {
    const amount = parseFloat(donationAmount)
    if (!amount || amount < 1) { showToast('Enter a valid amount'); return }
    const res = await fetch('/api/charities/donate', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ charity_id: selectedId, amount }),
    })
    const data = await res.json()
    if (data.client_secret) {
      showToast(`£${amount} donation initiated to ${selected?.name}! 💚`)
      setDonationAmount('')
    }
  }

  return (
    <div>
      <h1 className="font-head text-3xl font-extrabold mb-1">My Charity</h1>
      <p className="text-muted text-sm mb-8">Manage your charitable giving</p>

      {/* Current Charity Card */}
      <Card className="mb-6">
        <div className="flex items-center justify-between mb-5">
          <div className="font-head text-base font-bold">Current Charity</div>
        </div>
        {selected && (
          <>
            <div className="flex gap-4 items-start mb-4">
              <div className="w-14 h-14 rounded-xl flex items-center justify-center text-2xl flex-shrink-0"
                style={{ background: selected.color + '22' }}>❤️</div>
              <div>
                <div className="font-head text-xl font-bold">{selected.name}</div>
                <span className="text-xs text-muted bg-surface2 border border-border rounded-full px-2 py-0.5">{selected.cause}</span>
              </div>
            </div>
            <p className="text-muted text-sm leading-relaxed mb-4">{selected.description}</p>
            {selected.charity_events?.length > 0 && (
              <div className="mb-4">
                <div className="text-xs text-muted uppercase tracking-wider mb-2">Upcoming Events</div>
                {selected.charity_events.slice(0, 3).map(ev => (
                  <div key={ev.id} className="flex gap-2 text-sm mb-1.5">📅 {ev.title} — {new Date(ev.event_date).toLocaleDateString('en-GB', { day: 'numeric', month: 'short' })}</div>
                ))}
              </div>
            )}
            <div className="h-px bg-border my-4" />
            {/* Contribution Slider */}
            <div className="mb-4">
              <div className="text-xs text-muted uppercase tracking-wider mb-2">
                Contribution: <span className="text-accent font-bold">{pct}%</span>
              </div>
              <input type="range" min={10} max={50} value={pct} onChange={e => setPct(+e.target.value)} className="w-full mb-3" />
              <div className="bg-accent/8 border border-accent/20 rounded-xl p-4 text-center">
                <div className="font-head text-3xl font-extrabold text-accent">£{charityAmount}</div>
                <div className="text-sm text-muted mt-1">per {plan === 'yearly' ? 'year' : 'month'} to {selected.name}</div>
                <div className="text-xs text-muted mt-1">{pct}% of your £{planFee} subscription · Min 10%</div>
              </div>
            </div>
            <Button variant="primary" size="sm" onClick={handleSave} loading={saving}>Save Changes</Button>
          </>
        )}
      </Card>

      {/* One-Time Donation */}
      <Card className="mb-6">
        <div className="font-head text-base font-bold mb-4">One-Time Donation</div>
        <div className="flex gap-3">
          <input
            type="number"
            className="bg-surface2 border-2 border-border rounded-xl text-text text-base px-4 py-3 outline-none focus:border-accent flex-1"
            placeholder="£5.00"
            value={donationAmount}
            min="1"
            onChange={e => setDonationAmount(e.target.value)}
          />
          <Button variant="outline" onClick={handleDonate}>
            💚 Donate £{donationAmount || '?'}
          </Button>
        </div>
        <div className="text-xs text-muted mt-2">Independent of your subscription. Processed via Stripe.</div>
      </Card>

      {/* Charity Directory */}
      <div className="font-head text-base font-bold mb-4">All Partner Charities</div>
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        {charities.map(c => (
          <div
            key={c.id}
            className="p-5 rounded-2xl border-2 cursor-pointer transition-all duration-200 hover:-translate-y-0.5"
            style={{
              borderColor: selectedId === c.id ? c.color + '88' : 'var(--border)',
              background: selectedId === c.id ? c.color + '08' : 'var(--surface)',
            }}
            onClick={() => setSelectedId(c.id)}
          >
            <div className="flex gap-2 items-center mb-2">
              <div className="w-2.5 h-2.5 rounded-full flex-shrink-0" style={{ background: c.color }} />
              <span className="font-semibold text-sm">{c.name}</span>
            </div>
            <div className="text-xs text-muted mb-2">{c.cause}</div>
            <div className="font-head font-bold text-sm" style={{ color: c.color }}>
              £{(c.total_raised || 0).toLocaleString()} raised
            </div>
            <ProgressBar value={65} color={c.color} className="mt-2" />
          </div>
        ))}
      </div>

      {toast && (
        <div className="fixed bottom-6 right-6 bg-surface border border-accent/40 rounded-xl px-5 py-3 text-sm animate-slide-in shadow-2xl">
          ✅ {toast}
        </div>
      )}
    </div>
  )
}
