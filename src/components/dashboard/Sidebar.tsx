'use client'
import { useRouter, usePathname } from 'next/navigation'
import Link from 'next/link'
import { createClient } from '@/lib/supabase/client'
import { clsx } from 'clsx'

const USER_NAV = [
  { href: '/user',              icon: '🏠', label: 'Overview' },
  { href: '/user/scores',       icon: '⛳', label: 'My Scores' },
  { href: '/user/draws',        icon: '🎰', label: 'Draw History' },
  { href: '/user/charity',      icon: '❤️', label: 'My Charity' },
  { href: '/user/subscription', icon: '💳', label: 'Subscription' },
  { href: '/user/winners',      icon: '🏆', label: 'My Winnings' },
]

const ADMIN_NAV = [
  { href: '/admin',             icon: '📊', label: 'Overview' },
  { href: '/admin/users',       icon: '👥', label: 'Users' },
  { href: '/admin/draws',       icon: '🎰', label: 'Draw Engine' },
  { href: '/admin/winners',     icon: '🏆', label: 'Winners' },
  { href: '/admin/charities',   icon: '❤️', label: 'Charities' },
  { href: '/admin/reports',     icon: '📈', label: 'Reports' },
]

export default function Sidebar({
  isAdmin = false,
  profile,
}: {
  isAdmin?: boolean
  profile: { full_name: string; email: string; role: string }
}) {
  const pathname = usePathname()
  const router = useRouter()
  const nav = isAdmin ? ADMIN_NAV : USER_NAV

  const handleLogout = async () => {
    const supabase = createClient()
    await supabase.auth.signOut()
    router.push('/')
    router.refresh()
  }

  return (
    <aside className="w-60 bg-surface border-r border-border flex flex-col px-3 py-5 sticky top-16 h-[calc(100vh-64px)] overflow-y-auto flex-shrink-0">
      {/* Profile */}
      <div className="px-3 mb-4">
        {isAdmin && (
          <span className="inline-block text-xs bg-accent3/10 text-accent3 border border-accent3/30 rounded-full px-2 py-0.5 mb-2">🛡️ Admin</span>
        )}
        <div className="font-head font-bold text-sm truncate">{profile.full_name}</div>
        <div className="text-xs text-muted truncate">{profile.email}</div>
      </div>

      <div className="h-px bg-border mb-3" />

      <div className="text-xs text-muted uppercase tracking-widest px-3 mb-2 opacity-60">Navigation</div>

      <nav className="flex flex-col gap-1 flex-1">
        {nav.map(item => {
          const isActive = pathname === item.href
          return (
            <Link
              key={item.href}
              href={item.href}
              className={clsx(
                'flex items-center gap-2.5 px-3 py-2.5 rounded-xl text-sm font-medium transition-all duration-150',
                isActive
                  ? 'bg-accent/10 text-accent'
                  : 'text-muted hover:bg-surface2 hover:text-text'
              )}
            >
              <span>{item.icon}</span>
              {item.label}
            </Link>
          )
        })}
      </nav>

      <div className="mt-auto">
        <div className="h-px bg-border mb-3" />
        <button
          onClick={handleLogout}
          className="flex items-center gap-2.5 px-3 py-2.5 rounded-xl text-sm text-muted hover:text-text hover:bg-surface2 transition-all w-full"
        >
          <span>→</span> Sign Out
        </button>
      </div>
    </aside>
  )
}
