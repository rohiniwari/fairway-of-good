'use client'
import { useState, useEffect } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { createClient } from '@/lib/supabase/client'
import { Button, Input, Select, Card, Spinner } from '@/components/ui'

type Charity = { id: string; name: string; cause: string; color: string }

export default function SignupPage() {
  const router = useRouter()
  const [step, setStep] = useState(1) // 1: account, 2: plan+charity
  const [charities, setCharities] = useState<Charity[]>([])
  const [loadingCharities, setLoadingCharities] = useState(true)
  const [form, setForm] = useState({
    full_name: '', email: '', password: '',
    plan: 'monthly', charity_id: '', charity_percentage: 10,
  })
  const [errors, setErrors] = useState<Record<string, string>>({})
  const [loading, setLoading] = useState(false)
  const [globalError, setGlobalError] = useState('')

  useEffect(() => {
    fetch('/api/charities')
      .then(r => r.json())
      .then(d => { setCharities(d.charities || []); if (d.charities?.length) setForm(p => ({ ...p, charity_id: d.charities[0].id })) })
      .finally(() => setLoadingCharities(false))
  }, [])

  const validateStep1 = () => {
    const e: Record<string, string> = {}
    if (!form.full_name.trim()) e.full_name = 'Name is required'
    if (!form.email.includes('@')) e.email = 'Valid email required'
    if (form.password.length < 8) e.password = 'Minimum 8 characters'
    setErrors(e)
    return Object.keys(e).length === 0
  }

  const handleStep1 = () => { if (validateStep1()) setStep(2) }

  const handleSignup = async () => {
    if (!form.charity_id) { setErrors({ charity_id: 'Please select a charity' }); return }
    setLoading(true)
    setGlobalError('')
    try {
      const supabase = createClient()
      const { data, error: authError } = await supabase.auth.signUp({
        email: form.email,
        password: form.password,
        options: { data: { full_name: form.full_name } },
      })
      if (authError) { setGlobalError(authError.message); setLoading(false); return }
      if (!data.user) { setGlobalError('Signup failed. Please try again.'); setLoading(false); return }

      // Redirect to Stripe checkout
      const res = await fetch('/api/subscriptions/checkout', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          plan: form.plan,
          charityId: form.charity_id,
          charityPercentage: form.charity_percentage,
        }),
      })
      const { url, error: checkoutError } = await res.json()
      if (checkoutError) { setGlobalError(checkoutError); setLoading(false); return }
      window.location.href = url
    } catch (e) {
      setGlobalError('Something went wrong. Please try again.')
      setLoading(false)
    }
  }

  const planFee = form.plan === 'yearly' ? 89.99 : 9.99
  const charityAmount = (planFee * form.charity_percentage / 100).toFixed(2)

  return (
    <main className="min-h-screen flex items-center justify-center bg-bg px-4 py-12"
      style={{ background: 'radial-gradient(ellipse 80% 60% at 50% 30%, rgba(127,255,110,0.05) 0%, transparent 60%)' }}>
      <div className="w-full max-w-lg">
        <div className="text-center mb-8">
          <Link href="/" className="font-head text-2xl font-extrabold text-accent">⛳ Fairway for Good</Link>
          <h1 className="font-head text-3xl font-extrabold mt-4 mb-1">
            {step === 1 ? 'Create your account' : 'Choose your plan & charity'}
          </h1>
          <p className="text-muted text-sm">Step {step} of 2</p>
          <div className="flex gap-2 justify-center mt-3">
            {[1, 2].map(s => (
              <div key={s} className={`h-1.5 w-16 rounded-full transition-all ${s <= step ? 'bg-accent' : 'bg-border'}`} />
            ))}
          </div>
        </div>

        <Card className="p-8">
          {step === 1 && (
            <div className="space-y-4">
              <Input label="Full Name" placeholder="Your full name" value={form.full_name}
                error={errors.full_name}
                onChange={(e: React.ChangeEvent<HTMLInputElement>) => setForm(p => ({ ...p, full_name: e.target.value }))} />
              <Input label="Email" type="email" placeholder="you@example.com" value={form.email}
                error={errors.email}
                onChange={(e: React.ChangeEvent<HTMLInputElement>) => setForm(p => ({ ...p, email: e.target.value }))} />
              <Input label="Password" type="password" placeholder="Min 8 characters" value={form.password}
                error={errors.password}
                onChange={(e: React.ChangeEvent<HTMLInputElement>) => setForm(p => ({ ...p, password: e.target.value }))} />
              <Button variant="primary" className="w-full justify-center mt-2" onClick={handleStep1}>
                Continue →
              </Button>
              <div className="text-center mt-2">
                <span className="text-muted text-sm">Already have an account? </span>
                <Link href="/login" className="text-accent text-sm font-medium hover:underline">Sign in</Link>
              </div>
            </div>
          )}

          {step === 2 && (
            <div className="space-y-5">
              <Select label="Subscription Plan" value={form.plan}
                onChange={(e: React.ChangeEvent<HTMLSelectElement>) => setForm(p => ({ ...p, plan: e.target.value }))}>
                <option value="monthly">Monthly — £9.99/month</option>
                <option value="yearly">Yearly — £89.99/year (Save 25%)</option>
              </Select>

              <div className="flex flex-col gap-1.5">
                <label className="text-xs font-medium text-muted uppercase tracking-wider">Choose Your Charity</label>
                {loadingCharities ? (
                  <div className="flex items-center gap-2 p-3"><Spinner size={16} /><span className="text-sm text-muted">Loading charities…</span></div>
                ) : (
                  <div className="grid grid-cols-2 gap-2">
                    {charities.map(c => (
                      <button
                        key={c.id}
                        onClick={() => setForm(p => ({ ...p, charity_id: c.id }))}
                        className="p-3 rounded-xl border-2 text-left transition-all duration-150"
                        style={{
                          borderColor: form.charity_id === c.id ? c.color : 'var(--border)',
                          background: form.charity_id === c.id ? c.color + '12' : 'var(--surface2)',
                        }}
                      >
                        <div className="font-semibold text-sm truncate">{c.name}</div>
                        <div className="text-xs text-muted">{c.cause}</div>
                      </button>
                    ))}
                  </div>
                )}
                {errors.charity_id && <span className="text-xs text-accent3">{errors.charity_id}</span>}
              </div>

              <div>
                <label className="text-xs font-medium text-muted uppercase tracking-wider block mb-2">
                  Charity Contribution: {form.charity_percentage}%
                </label>
                <input
                  type="range" min={10} max={50} value={form.charity_percentage}
                  onChange={e => setForm(p => ({ ...p, charity_percentage: +e.target.value }))}
                  className="w-full"
                />
                <div className="bg-accent/8 border border-accent/20 rounded-xl p-4 mt-2 text-center">
                  <div className="font-head text-2xl font-extrabold text-accent">£{charityAmount}</div>
                  <div className="text-sm text-muted mt-0.5">
                    per {form.plan === 'yearly' ? 'year' : 'month'} to your chosen charity
                  </div>
                  <div className="text-xs text-muted mt-1">Min 10% required</div>
                </div>
              </div>

              {globalError && (
                <div className="bg-accent3/10 border border-accent3/30 rounded-xl p-3 text-sm text-accent3">⚠️ {globalError}</div>
              )}

              <div className="flex gap-3">
                <Button variant="secondary" onClick={() => setStep(1)}>← Back</Button>
                <Button variant="primary" className="flex-1 justify-center" onClick={handleSignup} loading={loading}>
                  {loading ? 'Redirecting to payment…' : 'Subscribe & Pay →'}
                </Button>
              </div>
              <div className="flex items-center justify-center gap-2 text-xs text-muted">
                <span>🔒</span> Secured by Stripe · Cancel anytime
              </div>
            </div>
          )}
        </Card>
      </div>
    </main>
  )
}
