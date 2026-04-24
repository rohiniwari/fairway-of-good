import { createClient } from '@/lib/supabase/server'
import Navbar from '@/components/public/Navbar'
import Link from 'next/link'

export default async function HowItWorksPage() {
  const supabase = createClient()
  const { data: { user } } = await supabase.auth.getUser()
  let profile = null
  if (user) {
    const { data } = await supabase.from('profiles').select('*').eq('id', user.id).single()
    profile = data
  }

  const steps = [
    {
      icon: '💳', title: '1. Subscribe to the Platform',
      desc: 'Choose between our Monthly (£9.99/mo) or Yearly (£89.99/yr) subscription. Payment is processed securely via Stripe. Your subscription unlocks full access to score entry, draw participation, and charity giving.',
    },
    {
      icon: '⛳', title: '2. Enter Your Stableford Scores',
      desc: 'Log up to 5 of your latest golf scores in Stableford format (range: 1–45). Only one score per date is allowed. The platform retains only your latest 5 scores — a new score automatically replaces the oldest. Scores are shown most-recent first.',
    },
    {
      icon: '❤️', title: '3. Choose Your Charity',
      desc: 'Pick from our curated list of partner charities at signup. A minimum of 10% of your subscription automatically goes to your chosen charity. You can increase this percentage anytime — and make one-time donations independently.',
    },
    {
      icon: '🎰', title: '4. Monthly Draw',
      desc: 'Each month, 5 numbers are drawn. These are matched against all active users\' entered Stableford scores. If any of your scores match 3, 4, or all 5 drawn numbers, you win a share of the corresponding prize tier.',
    },
    {
      icon: '🏆', title: '5. Prize Tiers',
      desc: '3-Match wins 25% of the prize pool (split among all 3-match winners). 4-Match wins 35% of the pool. 5-Match wins 40% — this is the Jackpot. If no one matches all 5, the jackpot rolls over to next month.',
    },
    {
      icon: '✅', title: '6. Winner Verification',
      desc: 'If you win, you\'ll be notified by email and asked to upload a screenshot proof of your scores from your golf platform. Our admin team reviews and approves submissions. Once verified, prizes are paid out to your account within 3–5 business days.',
    },
  ]

  const faqs = [
    { q: 'Can I enter more than 5 scores?', a: 'No. The platform retains only your latest 5 scores at any time. When you add a new score, the oldest is automatically removed.' },
    { q: 'What is Stableford scoring?', a: 'Stableford is a golf scoring system where points are awarded based on the number of strokes taken at each hole relative to par. Valid scores are between 1 and 45.' },
    { q: 'Can I enter two scores on the same date?', a: 'No. Only one score per date is permitted. You can edit or delete an existing score for a date, but not add a duplicate.' },
    { q: 'How is the prize pool calculated?', a: 'A fixed portion of each subscription contributes to the prize pool. 40% goes to the jackpot, 35% to 4-match, and 25% to 3-match winners.' },
    { q: 'What happens if no one wins the jackpot?', a: 'If there are no 5-match winners, the jackpot rolls over to the following month and is added on top of the next month\'s 5-match pool.' },
    { q: 'How is my charity contribution calculated?', a: 'You choose a percentage between 10% and 50% of your subscription fee. This goes directly to your chosen charity each billing period.' },
    { q: 'Can I change my charity?', a: 'Yes. You can change your charity at any time from your dashboard. The change takes effect from the next billing cycle.' },
    { q: 'How do I claim a prize?', a: 'If you win, you\'ll be notified by email. Log in to your dashboard, go to My Winnings, and upload a screenshot of your scores as proof. Our team verifies and pays out within 3–5 business days.' },
  ]

  return (
    <>
      <Navbar user={profile} />
      <main className="pt-24 pb-20">
        <div className="max-w-3xl mx-auto px-6">
          <div className="text-center mb-14">
            <div className="text-xs text-accent font-bold uppercase tracking-widest mb-3">How it works</div>
            <h1 className="font-head text-5xl font-extrabold mb-4">Your complete guide</h1>
            <p className="text-muted text-lg leading-relaxed">Everything you need to know about playing, giving, and winning.</p>
          </div>

          {/* Steps */}
          <div className="space-y-4 mb-16">
            {steps.map((step, i) => (
              <div key={i} className="bg-surface border border-border rounded-2xl p-6 grid grid-cols-[64px_1fr] gap-5 items-start">
                <div className="w-16 h-16 rounded-2xl bg-surface2 flex items-center justify-center text-3xl flex-shrink-0">{step.icon}</div>
                <div>
                  <h2 className="font-head text-lg font-bold mb-2">{step.title}</h2>
                  <p className="text-muted text-sm leading-relaxed">{step.desc}</p>
                </div>
              </div>
            ))}
          </div>

          {/* Prize Table */}
          <div className="bg-surface border border-border rounded-2xl overflow-hidden mb-16">
            <div className="p-6 border-b border-border">
              <h2 className="font-head text-xl font-bold">Prize Pool Breakdown</h2>
            </div>
            <table className="w-full">
              <thead>
                <tr className="border-b border-border bg-surface2">
                  {['Match Type', 'Pool Share', 'Rollover?'].map(h => (
                    <th key={h} className="text-left text-xs text-muted uppercase tracking-widest py-3 px-6">{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {[
                  ['5-Number Match', '40%', '✅ Yes (Jackpot)', 'var(--gold)'],
                  ['4-Number Match', '35%', '❌ No', 'var(--accent2)'],
                  ['3-Number Match', '25%', '❌ No', 'var(--accent)'],
                ].map(([match, pct, rollover, color]) => (
                  <tr key={String(match)} className="border-b border-border/50">
                    <td className="py-4 px-6 font-semibold text-sm" style={{ color: String(color) }}>{match}</td>
                    <td className="py-4 px-6 font-head font-bold" style={{ color: String(color) }}>{pct}</td>
                    <td className="py-4 px-6 text-sm text-muted">{rollover}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* FAQ */}
          <div className="mb-16">
            <h2 className="font-head text-2xl font-bold mb-6">Frequently Asked Questions</h2>
            <div className="space-y-3">
              {faqs.map((faq, i) => (
                <details key={i} className="bg-surface border border-border rounded-xl group">
                  <summary className="p-5 cursor-pointer font-semibold text-sm flex items-center justify-between select-none list-none">
                    {faq.q}
                    <span className="text-muted group-open:rotate-180 transition-transform text-xs">▼</span>
                  </summary>
                  <div className="px-5 pb-5 text-muted text-sm leading-relaxed">{faq.a}</div>
                </details>
              ))}
            </div>
          </div>

          <div className="text-center">
            <Link href="/signup">
              <button className="bg-accent text-bg font-bold px-10 py-4 rounded-xl text-lg hover:brightness-110 transition-all">
                Get Started → £9.99/mo
              </button>
            </Link>
          </div>
        </div>
      </main>
    </>
  )
}
