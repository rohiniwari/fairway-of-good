'use client'
import { useState } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { createClient } from '@/lib/supabase/client'
import { Button, Input, Card } from '@/components/ui'

export default function LoginPage() {
  const router = useRouter()
  const [form, setForm] = useState({ email: '', password: '' })
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  const handleSubmit = async () => {
    setError('')
    if (!form.email || !form.password) { setError('Please fill in all fields.'); return }
    setLoading(true)
    const supabase = createClient()
    const { data, error: authError } = await supabase.auth.signInWithPassword({
      email: form.email,
      password: form.password,
    })
    setLoading(false)
    if (authError) { setError(authError.message); return }
    // Check role
    const { data: profile } = await supabase.from('profiles').select('role').eq('id', data.user.id).single()
    if (profile?.role === 'admin') {
      router.push('/admin')
    } else {
      router.push('/user')
    }
    router.refresh()
  }

  return (
    <main className="min-h-screen flex items-center justify-center bg-bg px-4"
      style={{ background: 'radial-gradient(ellipse 80% 60% at 50% 30%, rgba(127,255,110,0.05) 0%, transparent 60%)' }}>
      <div className="w-full max-w-md">
        <div className="text-center mb-8">
          <Link href="/" className="font-head text-2xl font-extrabold text-accent">⛳ Fairway for Good</Link>
          <h1 className="font-head text-3xl font-extrabold mt-4 mb-1">Welcome back</h1>
          <p className="text-muted text-sm">Sign in to your account</p>
        </div>
        <Card className="p-8">
          <div className="space-y-4">
            <Input
              label="Email"
              type="email"
              placeholder="you@example.com"
              value={form.email}
              onChange={(e: React.ChangeEvent<HTMLInputElement>) => setForm(p => ({ ...p, email: e.target.value }))}
            />
            <Input
              label="Password"
              type="password"
              placeholder="••••••••"
              value={form.password}
              onChange={(e: React.ChangeEvent<HTMLInputElement>) => setForm(p => ({ ...p, password: e.target.value }))}
            />
            {error && (
              <div className="bg-accent3/10 border border-accent3/30 rounded-xl p-3 text-sm text-accent3">
                ⚠️ {error}
              </div>
            )}
            <Button
              variant="primary"
              className="w-full justify-center mt-2"
              onClick={handleSubmit}
              loading={loading}
              onKeyDown={(e: React.KeyboardEvent) => e.key === 'Enter' && handleSubmit()}
            >
              Sign In →
            </Button>
          </div>
          <div className="text-center mt-4">
            <span className="text-muted text-sm">Don't have an account? </span>
            <Link href="/signup" className="text-accent text-sm font-medium hover:underline">Sign up</Link>
          </div>
          <div className="h-px bg-border my-4" />
          <div className="flex items-center justify-center gap-2 text-xs text-muted">
            <span>🔒</span> Secured by Stripe · HTTPS encrypted
          </div>
        </Card>
      </div>
    </main>
  )
}
