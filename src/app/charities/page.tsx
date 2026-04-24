import { createClient } from '@/lib/supabase/server'
import Navbar from '@/components/public/Navbar'
import Link from 'next/link'

export default async function CharitiesPage() {
  const supabase = createClient()
  const { data: { user } } = await supabase.auth.getUser()
  let profile = null
  if (user) {
    const { data } = await supabase.from('profiles').select('*').eq('id', user.id).single()
    profile = data
  }

  const { data: charities } = await supabase
    .from('charities')
    .select('*, charity_events(*)')
    .eq('is_active', true)
    .order('is_featured', { ascending: false })

  return (
    <>
      <Navbar user={profile} />
      <main className="pt-24 pb-20">
        <div className="max-w-6xl mx-auto px-6">
          <div className="text-center mb-14">
            <div className="text-xs text-accent font-bold uppercase tracking-widest mb-3">Our Charities</div>
            <h1 className="font-head text-5xl font-extrabold mb-4">Every game, a greater cause</h1>
            <p className="text-muted text-lg max-w-lg mx-auto leading-relaxed">
              Choose the charity closest to your heart. A portion of every subscription goes directly to them.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {(charities || []).map((c: {
              id: string; name: string; cause: string; description: string
              color: string; total_raised: number; is_featured: boolean
              charity_events: { id: string; title: string; event_date: string }[]
            }) => (
              <div
                key={c.id}
                className="bg-surface border-2 rounded-2xl p-7 transition-all duration-200 hover:-translate-y-1 hover:shadow-lg"
                style={{ borderColor: c.color + '33' }}
              >
                {c.is_featured && (
                  <div className="inline-block bg-gold/10 text-gold border border-gold/25 text-xs font-bold px-2.5 py-0.5 rounded-full mb-3">★ Featured</div>
                )}
                <div className="w-14 h-14 rounded-2xl flex items-center justify-center text-2xl mb-4"
                  style={{ background: c.color + '22' }}>❤️</div>
                <h2 className="font-head text-lg font-bold mb-1">{c.name}</h2>
                <span className="text-xs bg-surface2 border border-border rounded-full px-2.5 py-0.5 text-muted">{c.cause}</span>
                <p className="text-muted text-sm leading-relaxed mt-3 mb-4">{c.description}</p>

                <div className="flex justify-between text-sm mb-2">
                  <span className="text-muted">Total raised</span>
                  <span className="font-head font-bold" style={{ color: c.color }}>
                    £{(c.total_raised || 0).toLocaleString()}
                  </span>
                </div>
                <div className="w-full bg-surface2 rounded-full h-1.5 mb-4">
                  <div className="h-1.5 rounded-full" style={{ width: '68%', background: c.color }} />
                </div>

                {c.charity_events?.length > 0 && (
                  <div className="mb-4">
                    <div className="text-xs text-muted uppercase tracking-wider mb-2">Upcoming Events</div>
                    {c.charity_events.slice(0, 3).map(ev => (
                      <div key={ev.id} className="flex gap-2 text-sm mb-1.5">
                        <span>📅</span>
                        <span>{ev.title} — {new Date(ev.event_date).toLocaleDateString('en-GB', { day: 'numeric', month: 'short' })}</span>
                      </div>
                    ))}
                  </div>
                )}

                <Link href="/signup">
                  <button
                    className="w-full border-2 rounded-xl py-2.5 text-sm font-semibold transition-all hover:opacity-90 mt-1"
                    style={{ borderColor: c.color, color: c.color }}
                  >
                    Support {c.name.split(' ')[0]} →
                  </button>
                </Link>
              </div>
            ))}
          </div>

          <div className="mt-16 text-center bg-surface border border-border rounded-2xl p-10">
            <h2 className="font-head text-3xl font-extrabold mb-3">Want to nominate a charity?</h2>
            <p className="text-muted text-lg mb-6 max-w-md mx-auto">We're always looking to expand our partner network. Get in touch.</p>
            <a href="mailto:charities@fairwayforgood.com">
              <button className="bg-accent text-bg font-bold px-8 py-3 rounded-xl hover:brightness-110 transition-all">
                ✉️ Contact Us
              </button>
            </a>
          </div>
        </div>
      </main>
    </>
  )
}
