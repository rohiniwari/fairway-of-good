'use client'
import { useState } from 'react'
import { Button, Card, Badge } from '@/components/ui'

export default function SubscriptionPageClient({
  subscription,
}: {
  subscription: {
    id: string; plan: string; status: string
    charity_percentage: number
    current_period_end: string
    cancel_at_period_end: boolean
    stripe_customer_id: string
  } | null
}) {
  const [loading, setLoading] = useState(false)
  const [toast, setToast] = useState('')

  const showToast = (msg: string) => { setToast(msg); setTimeout(() => setToast(''), 3000) }

  const openPortal = async () => {
    setLoading(true)
    const res = await fetch('/api/subscriptions/portal', { method: 'POST' })
    const { url } = await res.json()
    setLoading(false)
    if (url) window.location.href = url
    else showToast('Could not open billing portal.')
  }

  const plan = subscription?.plan || 'monthly'
  const planFee = plan === 'yearly' ? 89.99 : 9.99
  const charityPct = subscription?.charity_percentage || 10
  const charityAmount = (planFee * charityPct / 100).toFixed(2)
  const prizeContrib = (planFee * (1 - charityPct / 100) * 0.75).toFixed(2)
  const renewalDate = subscription?.current_period_end
    ? new Date(subscription.current_period_end).toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' })
    : '—'

  return (
    <div>
      <h1 className="font-head text-3xl font-extrabold mb-1">Subscription</h1>
      <p className="text-muted text-sm mb-8">Manage your plan and payment details</p>

      {!subscription ? (
        <Card className="text-center py-12">
          <div className="text-5xl mb-3">💳</div>
          <div className="font-head text-xl font-bold mb-2">No active subscription</div>
          <p className="text-muted text-sm mb-4">Subscribe to enter draws and support your charity.</p>
          <a href="/signup"><Button variant="primary">Subscribe Now →</Button></a>
        </Card>
      ) : (
        <>
          <Card className="mb-6">
            <div className="flex items-center justify-between mb-5">
              <div>
                <div className="font-head text-base font-bold">Current Plan</div>
                <div className="text-sm text-muted capitalize">{plan} subscription</div>
              </div>
              <Badge variant={subscription.status === 'active' ? 'green' : 'red'}>
                ● {subscription.status}
              </Badge>
            </div>
            <div className="bg-surface2 rounded-xl p-5 space-y-3 mb-5">
              {[
                ['Plan', <span key="p" className="capitalize font-semibold">{plan}</span>],
                ['Amount', <span key="a" className="font-head font-bold text-accent">£{planFee.toFixed(2)}/{plan === 'yearly' ? 'yr' : 'mo'}</span>],
                ['Charity contribution', `£${charityAmount} (${charityPct}%)`],
                ['Prize pool contribution', `£${prizeContrib}`],
                ['Renews', renewalDate],
                ['Cancel at period end', subscription.cancel_at_period_end ? '✅ Yes' : '❌ No'],
              ].map(([k, v]) => (
                <div key={String(k)} className="flex justify-between items-center text-sm">
                  <span className="text-muted">{k}</span>
                  <span>{v}</span>
                </div>
              ))}
            </div>
            <div className="grid grid-cols-2 gap-3">
              <Button variant="outline" onClick={openPortal} loading={loading}>
                💳 Manage Billing
              </Button>
              <Button variant="ghost" onClick={openPortal} loading={loading}>
                Cancel Subscription
              </Button>
            </div>
            <div className="text-xs text-muted mt-3 text-center">
              Billing managed securely via Stripe. Click "Manage Billing" to update payment method, cancel, or switch plans.
            </div>
          </Card>

          <Card>
            <div className="font-head text-base font-bold mb-4">Plan Comparison</div>
            <div className="grid grid-cols-2 gap-4">
              {[
                { name: 'Monthly', price: '£9.99/mo', features: ['Full access', 'Monthly draw', 'Score tracking', 'Charity giving'] },
                { name: 'Yearly', price: '£89.99/yr', features: ['Everything in Monthly', 'Save 25%', 'Annual report', 'Yearly badge'] },
              ].map((p) => (
                <div key={p.name} className={`rounded-xl p-4 border ${plan === p.name.toLowerCase() ? 'border-accent bg-accent/5' : 'border-border bg-surface2'}`}>
                  <div className="font-head font-bold mb-0.5">{p.name}</div>
                  <div className="text-accent text-sm font-semibold mb-3">{p.price}</div>
                  {p.features.map(f => (
                    <div key={f} className="text-xs text-muted flex gap-1.5 mb-1"><span className="text-accent">✓</span>{f}</div>
                  ))}
                  {plan === p.name.toLowerCase() && <Badge variant="green" className="mt-2">Current Plan</Badge>}
                </div>
              ))}
            </div>
          </Card>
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
