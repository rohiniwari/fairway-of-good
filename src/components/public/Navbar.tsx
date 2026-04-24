'use client'
import { useState } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { createClient } from '@/lib/supabase/client'
import { Button } from '@/components/ui'
import { clsx } from 'clsx'

export default function Navbar({
  user,
  isAdmin = false,
}: {
  user?: { email?: string; full_name?: string } | null
  isAdmin?: boolean
}) {
  const router = useRouter()
  const [menuOpen, setMenuOpen] = useState(false)

  const handleLogout = async () => {
    const supabase = createClient()
    await supabase.auth.signOut()
    router.push('/')
    router.refresh()
  }

  return (
    <nav className="fixed top-0 left-0 right-0 z-50 bg-bg/85 backdrop-blur-xl border-b border-border h-16 flex items-center justify-between px-6 md:px-8">
      {/* Logo */}
      <Link href="/" className="font-head text-xl font-extrabold text-accent tracking-tight">
        ⛳ Fairway for Good
      </Link>

      {/* Desktop links */}
      <div className="hidden md:flex items-center gap-1">
        {!user && (
          <>
            <Link href="/" className="text-muted hover:text-text text-sm px-3 py-2 rounded-lg hover:bg-surface2 transition-all">Home</Link>
            <Link href="/charities" className="text-muted hover:text-text text-sm px-3 py-2 rounded-lg hover:bg-surface2 transition-all">Charities</Link>
            <Link href="/how-it-works" className="text-muted hover:text-text text-sm px-3 py-2 rounded-lg hover:bg-surface2 transition-all">How It Works</Link>
          </>
        )}
        {isAdmin && (
          <span className="text-xs text-muted px-3 py-1 bg-surface2 rounded-lg border border-border mr-2">🛡️ Admin Panel</span>
        )}
      </div>

      {/* Auth buttons */}
      <div className="flex items-center gap-2">
        {user ? (
          <>
            <Link href={isAdmin ? '/admin' : '/user'}>
              <Button variant="outline" size="sm">Dashboard →</Button>
            </Link>
            <Button variant="ghost" size="sm" onClick={handleLogout}>Sign Out</Button>
          </>
        ) : (
          <>
            <Link href="/login">
              <Button variant="ghost" size="sm">Sign In</Button>
            </Link>
            <Link href="/signup">
              <Button variant="primary" size="sm" className="animate-glow">Subscribe →</Button>
            </Link>
          </>
        )}
      </div>
    </nav>
  )
}
