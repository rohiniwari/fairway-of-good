'use client'
import { useState, useEffect } from 'react'
import Link from 'next/link'
import { Button, Badge, Card, ProgressBar } from '@/components/ui'

type Charity = {
  id: string; name: string; cause: string; description: string
  color: string; total_raised: number; is_featured: boolean
  charity_events: { id: string; title: string; event_date: string }[]
}

type Draw = {
  id: string; month_label: string; drawn_numbers: number[]
  prize_pool: number; five_match_pool: number; four_match_pool: number
  three_match_pool: number; jackpot_amount: number; jackpot_rollover: boolean
}

export default function HomepageClient({
  charities, latestDraw, activeUsers,
}: {
  charities: Charity[]
  latestDraw: Draw | null
  activeUsers: number
}) {
  const [revealCount, setRevealCount] = useState(0)
  const [activeCharity, setActiveCharity] = useState(0)

  useEffect(() => {
    if (revealCount < 5) {
      const t = setTimeout(() => setRevealCount(c => c + 1), 500 + revealCount * 200)
      return () => clearTimeout(t)
    }
  }, [revealCount])

  const drawn = latestDraw?.drawn_numbers || [12, 28, 35, 41, 19]
  const prizePool = latestDraw?.prize_pool || 8200
  const fivePool = latestDraw?.five_match_pool || prizePool * 0.4
  const fourPool = latestDraw?.four_match_pool || prizePool * 0.35
  const threePool = latestDraw?.three_match_pool || prizePool * 0.25

  const displayCharities = charities.length > 0 ? charities : [
    { id: '1', name: 'Macmillan Cancer Support', cause: 'Cancer Care', description: 'Supporting people living with cancer across the UK.', color: '#00B5AD', total_raised: 12400, is_featured: true, charity_events: [] },
    { id: '2', name: 'Mind UK', cause: 'Mental Health', description: 'Better mental health for all.', color: '#8B5CF6', total_raised: 9870, is_featured: true, charity_events: [] },
  ]

  const totalRaised = displayCharities.reduce((s, c) => s + (c.total_raised || 0), 0)

  return (
    <main>
      {/* ── HERO ── */}
      <section className="min-h-screen flex items-center relative overflow-hidden pt-16">
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_80%_60%_at_60%_40%,rgba(127,255,110,0.06)_0%,transparent_60%),radial-gradient(ellipse_60%_80%_at_20%_80%,rgba(91,224,240,0.05)_0%,transparent_50%)] pointer-events-none" />
        <div className="absolute inset-0 opacity-30 pointer-events-none"
          style={{ backgroundImage: 'linear-gradient(var(--border) 1px,transparent 1px),linear-gradient(90deg,var(--border) 1px,transparent 1px)', backgroundSize: '60px 60px' }} />

        <div className="max-w-6xl mx-auto px-6 py-20 relative z-10 w-full">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-16 items-center">
            {/* Left */}
            <div>
              <div className="animate-fade-up inline-flex items-center gap-2 bg-accent/10 border border-accent/25 rounded-full px-4 py-1.5 mb-6">
                <span className="text-accent text-xs font-bold tracking-widest uppercase">Golf · Charity · Rewards</span>
              </div>
              <h1 className="animate-fade-up-2 font-head font-extrabold leading-[1.1] mb-5 text-5xl lg:text-6xl">
                Play golf.<br />
                <span className="text-accent">Change lives.</span><br />
                Win prizes.
              </h1>
              <p className="animate-fade-up-3 text-muted text-lg leading-relaxed mb-8 max-w-lg">
                The UK's first subscription platform combining golf score tracking, monthly prize draws, and direct charity giving — all in one place.
              </p>
              <div className="animate-fade-up-4 flex gap-3 flex-wrap">
                <Link href="/signup">
                  <Button variant="primary" size="lg" className="animate-glow">Start for £9.99/mo →</Button>
                </Link>
                <Link href="/how-it-works">
                  <Button variant="secondary" size="lg">How It Works</Button>
                </Link>
              </div>
              <div className="mt-8 flex gap-8 flex-wrap">
                {[
                  [`£${totalRaised.toLocaleString()}`, 'Total charity raised'],
                  [`${activeUsers.toLocaleString()}+`, 'Active members'],
                  [`£${prizePool.toLocaleString()}`, "This month's prize pool"],
                ].map(([v, l]) => (
                  <div key={l}>
                    <div className="font-head text-xl font-extrabold text-accent">{v}</div>
                    <div className="text-xs text-muted mt-0.5">{l}</div>
                  </div>
                ))}
              </div>
            </div>

            {/* Right — Draw Card */}
            <div className="relative">
              <Card className="p-7">
                <div className="flex items-center justify-between mb-4">
                  <div>
                    <div className="text-xs text-muted uppercase tracking-widest mb-1">This Month's Draw</div>
                    <div className="font-head text-xl font-extrabold">{latestDraw?.month_label || 'April 2026'}</div>
                  </div>
                  <Badge variant="green">● Live</Badge>
                </div>

                <div className="flex gap-2.5 justify-center flex-wrap mb-5">
                  {drawn.map((n, i) => (
                    <div
                      key={i}
                      className={`w-14 h-14 rounded-full border-2 flex items-center justify-center font-head font-bold text-lg transition-all duration-300 ${i < revealCount ? 'animate-ball-reveal bg-accent/12 border-accent text-accent' : 'bg-surface2 border-border text-muted opacity-30'}`}
                    >
                      {i < revealCount ? n : '?'}
                    </div>
                  ))}
                </div>

                <div className="bg-surface2 rounded-xl p-4 space-y-2.5 mb-5">
                  {[
                    ['👑 5-Match Jackpot', `£${fivePool.toLocaleString()}`, 'text-gold'],
                    ['🥈 4-Match Prize', `£${fourPool.toLocaleString()}`, 'text-accent2'],
                    ['🥉 3-Match Prize', `£${threePool.toLocaleString()}`, 'text-accent'],
                  ].map(([label, val, cls]) => (
                    <div key={label} className="flex justify-between items-center">
                      <span className="text-sm text-muted">{label}</span>
                      <span className={`font-head font-bold ${cls}`}>{val}</span>
                    </div>
                  ))}
                </div>

                {latestDraw?.jackpot_rollover && (
                  <div className="bg-gold/10 border border-gold/25 rounded-xl p-3 mb-4 text-center">
                    <span className="text-gold text-sm font-semibold">👑 Jackpot rolled over from last month!</span>
                  </div>
                )}

                <Link href="/signup" className="block">
                  <Button variant="primary" className="w-full justify-center animate-glow">Join & Enter This Draw →</Button>
                </Link>
              </Card>
              <div className="absolute -top-4 -right-4 bg-gold text-bg rounded-xl px-3.5 py-2 font-head font-extrabold text-sm animate-float">
                👑 Jackpot Rolls Over!
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ── TICKER ── */}
      <div className="overflow-hidden bg-surface border-y border-border py-3">
        <div className="flex animate-ticker" style={{ width: 'max-content' }}>
          {[...Array(2)].map((_, oi) =>
            ['James O. won £840 last month', `£${totalRaised.toLocaleString()} donated to charity`, `${activeUsers}+ members entered April draw`, 'Sophie T. won £262 in March', 'Draw results every month', 'Min 10% of every sub goes to charity', 'New jackpot every month'].map((item, i) => (
              <div key={`${oi}-${i}`} className="flex items-center gap-3 px-12 text-sm text-muted whitespace-nowrap">
                <span className="w-1.5 h-1.5 rounded-full bg-accent flex-shrink-0" />
                {item}
              </div>
            ))
          )}
        </div>
      </div>

      {/* ── HOW IT WORKS ── */}
      <section className="py-24 bg-surface">
        <div className="max-w-6xl mx-auto px-6">
          <div className="text-center mb-14">
            <div className="text-xs text-accent font-bold uppercase tracking-widest mb-3">How it works</div>
            <h2 className="font-head text-4xl font-extrabold mb-4">Simple. Meaningful. Exciting.</h2>
            <p className="text-muted text-lg max-w-lg mx-auto leading-relaxed">Four steps to a better golf experience that gives back</p>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {[
              { num: '01', icon: '💳', title: 'Subscribe', desc: 'Choose monthly or yearly. Every subscription contributes directly to your chosen charity.' },
              { num: '02', icon: '⛳', title: 'Enter Scores', desc: 'Log your last 5 Stableford scores (1–45). Your scores become your draw entries.' },
              { num: '03', icon: '❤️', title: 'Give Back', desc: 'At least 10% of every subscription goes to your chosen charity. Give more anytime.' },
              { num: '04', icon: '🏆', title: 'Win Prizes', desc: 'Monthly draws match your scores. Match 3, 4, or 5 numbers to win from the prize pool.' },
            ].map((step) => (
              <Card key={step.num} hover className="p-7">
                <div className="font-head text-xs font-bold text-accent tracking-widest mb-3">{step.num}</div>
                <div className="text-3xl mb-3">{step.icon}</div>
                <div className="font-head text-lg font-bold mb-2">{step.title}</div>
                <p className="text-muted text-sm leading-relaxed">{step.desc}</p>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* ── CHARITY IMPACT ── */}
      <section className="py-24">
        <div className="max-w-6xl mx-auto px-6">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-16 items-center">
            <div>
              <div className="text-xs text-accent font-bold uppercase tracking-widest mb-3">Charity Impact</div>
              <h2 className="font-head text-4xl font-extrabold mb-4">
                Your game,<br /><span className="text-accent2">their lifeline</span>
              </h2>
              <p className="text-muted text-lg leading-relaxed mb-8 max-w-md">
                We lead with purpose. Every swing, every score — a portion goes to the causes that need it most.
              </p>
              <div className="grid grid-cols-2 gap-3">
                {[
                  [`£${totalRaised.toLocaleString()}`, 'Total raised', 'var(--accent)'],
                  [`${activeUsers}+`, 'Active donors', 'var(--accent2)'],
                  [displayCharities.length.toString(), 'Partner charities', 'var(--gold)'],
                  ['10–50%', 'Contribution range', 'var(--accent3)'],
                ].map(([v, l, c]) => (
                  <div key={l} className="bg-surface border border-border rounded-xl p-4">
                    <div className="font-head text-2xl font-extrabold" style={{ color: c }}>{v}</div>
                    <div className="text-xs text-muted mt-1">{l}</div>
                  </div>
                ))}
              </div>
            </div>
            <div>
              <div className="flex gap-2 flex-wrap mb-4">
                {displayCharities.map((c, i) => (
                  <button
                    key={c.id}
                    onClick={() => setActiveCharity(i)}
                    className="text-xs px-3 py-1.5 rounded-full border transition-all duration-200"
                    style={{
                      borderColor: activeCharity === i ? c.color : 'var(--border)',
                      color: activeCharity === i ? c.color : 'var(--muted)',
                      background: activeCharity === i ? c.color + '15' : 'transparent',
                    }}
                  >
                    {c.name.split(' ')[0]}
                  </button>
                ))}
              </div>
              {displayCharities[activeCharity] && (
                <Card style={{ borderColor: displayCharities[activeCharity].color + '44', transition: 'all 0.3s' }} className="p-7">
                  <div className="flex gap-4 items-start mb-5">
                    <div className="w-12 h-12 rounded-xl flex items-center justify-center text-2xl flex-shrink-0" style={{ background: displayCharities[activeCharity].color + '22' }}>❤️</div>
                    <div>
                      <div className="font-head text-lg font-bold">{displayCharities[activeCharity].name}</div>
                      <span className="text-xs text-muted">{displayCharities[activeCharity].cause}</span>
                    </div>
                  </div>
                  <p className="text-muted text-sm leading-relaxed mb-4">{displayCharities[activeCharity].description}</p>
                  <div className="flex justify-between text-sm mb-2">
                    <span className="text-muted">Total raised</span>
                    <span className="font-head font-bold" style={{ color: displayCharities[activeCharity].color }}>
                      £{(displayCharities[activeCharity].total_raised || 0).toLocaleString()}
                    </span>
                  </div>
                  <ProgressBar value={68} color={displayCharities[activeCharity].color} />
                  {displayCharities[activeCharity].charity_events?.length > 0 && (
                    <div className="mt-4">
                      <div className="text-xs text-muted uppercase tracking-wider mb-2">Upcoming Events</div>
                      {displayCharities[activeCharity].charity_events.slice(0, 3).map(ev => (
                        <div key={ev.id} className="flex gap-2 items-center text-sm mb-1.5">
                          <span>📅</span> {ev.title} — {new Date(ev.event_date).toLocaleDateString('en-GB', { day: 'numeric', month: 'short' })}
                        </div>
                      ))}
                    </div>
                  )}
                </Card>
              )}
            </div>
          </div>
        </div>
      </section>

      {/* ── PRIZE TIERS ── */}
      <section className="py-24 bg-surface">
        <div className="max-w-6xl mx-auto px-6">
          <div className="text-center mb-14">
            <div className="text-xs text-accent font-bold uppercase tracking-widest mb-3">Prize Structure</div>
            <h2 className="font-head text-4xl font-extrabold">Three ways to win</h2>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {[
              { icon: '👑', match: '5-Number Match', pct: '40%', color: 'var(--gold)', rollover: true, desc: 'The jackpot. Match all five numbers. Rolls over each month if unclaimed.' },
              { icon: '🥈', match: '4-Number Match', pct: '35%', color: 'var(--accent2)', rollover: false, desc: 'Match any four of the five drawn numbers against your logged scores.' },
              { icon: '🥉', match: '3-Number Match', pct: '25%', color: 'var(--accent)', rollover: false, desc: 'Match any three numbers. Split equally among all 3-match winners.' },
            ].map((tier) => (
              <Card key={tier.match} className="p-7" style={{ borderColor: tier.color + '33' }}>
                <div className="text-4xl mb-4">{tier.icon}</div>
                <div className="font-head text-4xl font-extrabold mb-1" style={{ color: tier.color }}>{tier.pct}</div>
                <div className="text-xs text-muted mb-3">of prize pool</div>
                <div className="font-head text-lg font-bold mb-3">{tier.match}</div>
                <p className="text-muted text-sm leading-relaxed">{tier.desc}</p>
                {tier.rollover && <Badge variant="gold" className="mt-3">Jackpot rolls over →</Badge>}
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* ── PRICING ── */}
      <section className="py-24" id="pricing">
        <div className="max-w-4xl mx-auto px-6">
          <div className="text-center mb-14">
            <div className="text-xs text-accent font-bold uppercase tracking-widest mb-3">Pricing</div>
            <h2 className="font-head text-4xl font-extrabold mb-3">Simple, honest pricing</h2>
            <p className="text-muted text-lg">No hidden fees. Cancel anytime. Min 10% goes to charity.</p>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 max-w-2xl mx-auto">
            {[
              {
                name: 'Monthly', price: '£9.99', period: '/month',
                features: ['Full platform access', 'Monthly draw entry', 'Score tracking (5 scores)', 'Charity contribution (min 10%)', 'Winner verification'],
                featured: false,
              },
              {
                name: 'Yearly', price: '£89.99', period: '/year', save: 'Save 25%',
                features: ['Everything in Monthly', 'Priority draw entry', 'Annual impact report', 'Exclusive yearly badge', 'Early feature access'],
                featured: true,
              },
            ].map((plan) => (
              <div
                key={plan.name}
                className={`rounded-2xl p-8 text-center border-2 transition-all duration-200 hover:-translate-y-1 ${plan.featured ? 'border-accent bg-accent/4' : 'border-border bg-surface'}`}
              >
                {plan.featured && (
                  <div className="bg-accent text-bg text-xs font-bold px-3 py-1 rounded-full inline-block mb-4 uppercase tracking-wider">Best Value</div>
                )}
                <div className="font-head text-xl font-extrabold mb-2">{plan.name}</div>
                <div className="flex items-baseline gap-1 justify-center mb-2">
                  <span className={`font-head text-4xl font-extrabold ${plan.featured ? 'text-accent' : ''}`}>{plan.price}</span>
                  <span className="text-muted text-sm">{plan.period}</span>
                </div>
                {'save' in plan && plan.save && <Badge variant="green" className="mb-4">{plan.save}</Badge>}
                <div className="h-px bg-border my-5" />
                <ul className="space-y-2.5 text-left mb-6">
                  {plan.features.map(f => (
                    <li key={f} className="flex gap-2.5 items-center text-sm">
                      <span className="text-accent font-bold">✓</span> {f}
                    </li>
                  ))}
                </ul>
                <Link href="/signup">
                  <Button variant={plan.featured ? 'primary' : 'outline'} className="w-full justify-center">Get Started →</Button>
                </Link>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── CTA BANNER ── */}
      <section className="py-20 bg-[radial-gradient(ellipse_80%_80%_at_50%_50%,rgba(127,255,110,0.07)_0%,transparent_70%)]">
        <div className="max-w-2xl mx-auto px-6 text-center">
          <h2 className="font-head text-4xl lg:text-5xl font-extrabold mb-4">Ready to make your game matter?</h2>
          <p className="text-muted text-lg mb-8">Join {activeUsers}+ golfers already playing with purpose.</p>
          <Link href="/signup">
            <Button variant="primary" size="lg" className="animate-glow text-lg px-10">Subscribe Now — £9.99/mo →</Button>
          </Link>
        </div>
      </section>

      {/* ── FOOTER ── */}
      <footer className="bg-surface border-t border-border py-10">
        <div className="max-w-6xl mx-auto px-6 flex flex-col md:flex-row items-center justify-between gap-6">
          <div>
            <div className="font-head text-xl font-extrabold text-accent">⛳ Fairway for Good</div>
            <div className="text-xs text-muted mt-1">Golf · Charity · Rewards</div>
          </div>
          <div className="flex gap-6 flex-wrap">
            {['About', 'Charities', 'How It Works', 'Privacy', 'Terms'].map(l => (
              <span key={l} className="text-sm text-muted hover:text-text cursor-pointer transition-colors">{l}</span>
            ))}
          </div>
          <div className="text-xs text-muted">© 2026 Fairway for Good Ltd</div>
        </div>
      </footer>
    </main>
  )
}
