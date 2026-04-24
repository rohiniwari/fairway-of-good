'use client'
import { useState, useEffect } from 'react'
import { clsx } from 'clsx'

// ── Button ─────────────────────────────────────────────────────────────────────
type ButtonVariant = 'primary' | 'secondary' | 'ghost' | 'danger' | 'outline'
type ButtonSize = 'sm' | 'md' | 'lg'

export function Button({
  children, variant = 'primary', size = 'md', className = '',
  disabled, loading, onClick, type = 'button', ...props
}: {
  children: React.ReactNode
  variant?: ButtonVariant
  size?: ButtonSize
  className?: string
  disabled?: boolean
  loading?: boolean
  onClick?: () => void
  type?: 'button' | 'submit' | 'reset'
  [key: string]: unknown
}) {
  const base = 'inline-flex items-center gap-2 rounded-xl font-medium transition-all duration-200 cursor-pointer border-0 outline-none disabled:opacity-50 disabled:cursor-not-allowed'
  const variants = {
    primary: 'bg-accent text-bg font-bold hover:-translate-y-0.5 hover:brightness-110',
    secondary: 'bg-surface2 text-text border border-border hover:border-accent hover:text-accent',
    ghost: 'bg-transparent text-muted hover:text-text hover:bg-surface2',
    danger: 'bg-red-900/20 text-accent3 border border-red-500/30 hover:bg-red-900/40',
    outline: 'bg-transparent text-accent border-2 border-accent hover:bg-accent/10',
  }
  const sizes = {
    sm: 'px-4 py-2 text-sm',
    md: 'px-6 py-3 text-base',
    lg: 'px-8 py-4 text-lg',
  }
  return (
    <button
      type={type}
      disabled={disabled || loading}
      onClick={onClick}
      className={clsx(base, variants[variant], sizes[size], className)}
      {...props}
    >
      {loading ? <span className="w-4 h-4 border-2 border-bg/30 border-t-bg rounded-full animate-spin-slow" /> : children}
    </button>
  )
}

// ── Card ───────────────────────────────────────────────────────────────────────
export function Card({
  children, className = '', hover = false, style,
}: {
  children: React.ReactNode
  className?: string
  hover?: boolean
  style?: React.CSSProperties
}) {
  return (
    <div
      style={style}
      className={clsx(
        'bg-surface border border-border rounded-2xl p-6',
        hover && 'transition-all duration-200 hover:border-accent hover:-translate-y-1 hover:shadow-lg cursor-pointer',
        className
      )}
    >
      {children}
    </div>
  )
}

// ── Badge ──────────────────────────────────────────────────────────────────────
type BadgeVariant = 'green' | 'blue' | 'red' | 'gold' | 'gray'

export function Badge({ children, variant = 'gray' }: { children: React.ReactNode; variant?: BadgeVariant }) {
  const variants = {
    green: 'bg-accent/10 text-accent border border-accent/25',
    blue:  'bg-accent2/10 text-accent2 border border-accent2/25',
    red:   'bg-accent3/10 text-accent3 border border-accent3/25',
    gold:  'bg-gold/10 text-gold border border-gold/25',
    gray:  'bg-surface2 text-muted border border-border',
  }
  return (
    <span className={clsx('inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-semibold', variants[variant])}>
      {children}
    </span>
  )
}

// ── Input ──────────────────────────────────────────────────────────────────────
export function Input({
  label, error, className = '', ...props
}: {
  label?: string
  error?: string
  className?: string
  [key: string]: unknown
}) {
  return (
    <div className="flex flex-col gap-1.5">
      {label && <label className="text-xs font-medium text-muted uppercase tracking-wider">{label}</label>}
      <input
        className={clsx(
          'bg-surface2 border-2 border-border rounded-xl text-text font-body text-base px-4 py-3 outline-none transition-colors duration-200 w-full placeholder:text-muted',
          'focus:border-accent',
          error && 'border-accent3',
          className
        )}
        {...props}
      />
      {error && <span className="text-xs text-accent3">{error}</span>}
    </div>
  )
}

// ── Select ─────────────────────────────────────────────────────────────────────
export function Select({
  label, children, className = '', ...props
}: {
  label?: string
  children: React.ReactNode
  className?: string
  [key: string]: unknown
}) {
  return (
    <div className="flex flex-col gap-1.5">
      {label && <label className="text-xs font-medium text-muted uppercase tracking-wider">{label}</label>}
      <select
        className={clsx(
          'bg-surface2 border-2 border-border rounded-xl text-text font-body text-base px-4 py-3 outline-none transition-colors duration-200 w-full cursor-pointer',
          'focus:border-accent',
          className
        )}
        {...props}
      >
        {children}
      </select>
    </div>
  )
}

// ── Modal ──────────────────────────────────────────────────────────────────────
export function Modal({
  open, onClose, title, subtitle, children,
}: {
  open: boolean
  onClose: () => void
  title: string
  subtitle?: string
  children: React.ReactNode
}) {
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') onClose() }
    if (open) document.addEventListener('keydown', onKey)
    return () => document.removeEventListener('keydown', onKey)
  }, [open, onClose])

  if (!open) return null
  return (
    <div
      className="fixed inset-0 bg-black/75 backdrop-blur-sm z-50 flex items-center justify-center p-6"
      onClick={e => { if (e.target === e.currentTarget) onClose() }}
    >
      <div className="bg-surface border border-border rounded-2xl p-8 max-w-md w-full animate-fade-up max-h-[90vh] overflow-y-auto">
        <div className="flex justify-between items-start mb-6">
          <div>
            <h2 className="font-head text-xl font-bold">{title}</h2>
            {subtitle && <p className="text-muted text-sm mt-1">{subtitle}</p>}
          </div>
          <button onClick={onClose} className="text-muted hover:text-text transition-colors p-1">✕</button>
        </div>
        {children}
      </div>
    </div>
  )
}

// ── Toast ──────────────────────────────────────────────────────────────────────
export function Toast({ message, type = 'success', onClose }: {
  message: string; type?: 'success' | 'error'; onClose: () => void
}) {
  useEffect(() => {
    const t = setTimeout(onClose, 3500)
    return () => clearTimeout(t)
  }, [onClose])

  return (
    <div className={clsx(
      'fixed bottom-6 right-6 z-[200] bg-surface border rounded-xl p-4 flex items-center gap-3 animate-slide-in shadow-2xl max-w-xs',
      type === 'success' ? 'border-accent/40' : 'border-accent3/40'
    )}>
      <span className="text-lg">{type === 'success' ? '✅' : '❌'}</span>
      <span className="text-sm flex-1">{message}</span>
      <button onClick={onClose} className="text-muted hover:text-text text-sm">✕</button>
    </div>
  )
}

// ── Stat Card ──────────────────────────────────────────────────────────────────
export function StatCard({ label, value, sub, color }: {
  label: string; value: string | number; sub?: string; color?: string
}) {
  return (
    <div className="bg-surface border border-border rounded-xl p-5">
      <div className="text-xs text-muted uppercase tracking-widest mb-2">{label}</div>
      <div className="font-head text-3xl font-extrabold leading-none" style={{ color: color || 'var(--text)' }}>{value}</div>
      {sub && <div className="text-xs text-muted mt-1.5">{sub}</div>}
    </div>
  )
}

// ── Progress Bar ───────────────────────────────────────────────────────────────
export function ProgressBar({ value, color = 'var(--accent)', height = 6 }: {
  value: number; color?: string; height?: number
}) {
  return (
    <div className="w-full bg-surface2 rounded-full overflow-hidden" style={{ height }}>
      <div
        className="h-full rounded-full transition-all duration-500"
        style={{ width: `${Math.min(100, Math.max(0, value))}%`, background: color }}
      />
    </div>
  )
}

// ── Score Ball ─────────────────────────────────────────────────────────────────
export function ScoreBall({ score, isMatch = false, size = 48 }: {
  score: number; isMatch?: boolean; size?: number
}) {
  return (
    <div
      className="rounded-full flex items-center justify-center font-head font-bold border-2 transition-all duration-200"
      style={{
        width: size, height: size, fontSize: size * 0.33,
        background: isMatch ? 'rgba(127,255,110,0.12)' : 'var(--surface2)',
        borderColor: isMatch ? 'var(--accent)' : 'var(--border)',
        color: isMatch ? 'var(--accent)' : 'var(--text)',
      }}
    >
      {score}
    </div>
  )
}

// ── Avatar ─────────────────────────────────────────────────────────────────────
export function Avatar({ name, size = 36 }: { name: string; size?: number }) {
  const initials = name.split(' ').map(w => w[0]).join('').slice(0, 2).toUpperCase()
  return (
    <div
      className="rounded-full flex items-center justify-center font-head font-bold flex-shrink-0"
      style={{
        width: size, height: size, fontSize: size * 0.38,
        background: 'rgba(127,255,110,0.15)', color: 'var(--accent)',
      }}
    >
      {initials}
    </div>
  )
}

// ── Divider ────────────────────────────────────────────────────────────────────
export function Divider({ className = '' }: { className?: string }) {
  return <div className={clsx('h-px bg-border', className)} />
}

// ── Loading Spinner ────────────────────────────────────────────────────────────
export function Spinner({ size = 20 }: { size?: number }) {
  return (
    <div
      className="rounded-full border-2 border-border border-t-accent animate-spin-slow inline-block flex-shrink-0"
      style={{ width: size, height: size }}
    />
  )
}
