'use client'
import { useState, useEffect, useCallback } from 'react'
import { Button, Card, Badge, Avatar, Modal, Spinner } from '@/components/ui'

type User = {
  id: string; full_name: string; email: string; role: string; created_at: string
  subscriptions: { plan: string; status: string; charity_percentage: number; charities: { name: string; color: string } | null }[]
  scores: { id: string; score: number; played_date: string }[]
}

export default function AdminUsersPage() {
  const [users, setUsers] = useState<User[]>([])
  const [loading, setLoading] = useState(true)
  const [search, setSearch] = useState('')
  const [selectedUser, setSelectedUser] = useState<User | null>(null)
  const [toast, setToast] = useState('')

  const showToast = (msg: string) => { setToast(msg); setTimeout(() => setToast(''), 3000) }

  const fetchUsers = useCallback(async () => {
    setLoading(true)
    const res = await fetch(`/api/admin/users${search ? `?search=${encodeURIComponent(search)}` : ''}`)
    const data = await res.json()
    setUsers(data.users || [])
    setLoading(false)
  }, [search])

  useEffect(() => {
    const t = setTimeout(fetchUsers, 300)
    return () => clearTimeout(t)
  }, [fetchUsers])

  const sub = (u: User) => u.subscriptions?.[0]
  const statusVariant = (s: string): 'green' | 'red' | 'gold' | 'gray' => {
    if (s === 'active') return 'green'
    if (s === 'cancelled') return 'red'
    if (s === 'past_due') return 'gold'
    return 'gray'
  }

  return (
    <div>
      <h1 className="font-head text-3xl font-extrabold mb-1">User Management</h1>
      <p className="text-muted text-sm mb-8">View, edit and manage all platform users</p>

      <div className="flex items-center gap-3 mb-5">
        <div className="relative flex-1 max-w-md">
          <span className="absolute left-3 top-1/2 -translate-y-1/2 text-muted text-sm">🔍</span>
          <input
            className="bg-surface2 border-2 border-border rounded-xl text-text text-sm pl-9 pr-4 py-3 outline-none focus:border-accent w-full"
            placeholder="Search by name or email…"
            value={search}
            onChange={e => setSearch(e.target.value)}
          />
        </div>
        <span className="text-sm text-muted">{users.length} users</span>
      </div>

      <Card className="overflow-hidden p-0">
        {loading ? (
          <div className="flex justify-center py-12"><Spinner /></div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b border-border">
                  {['User', 'Plan', 'Status', 'Charity', 'Joined', 'Actions'].map(h => (
                    <th key={h} className="text-left text-xs text-muted uppercase tracking-widest py-4 px-5">{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {users.map(u => (
                  <tr key={u.id} className="border-b border-border/50 hover:bg-surface2/40 transition-colors">
                    <td className="py-4 px-5">
                      <div className="flex items-center gap-3">
                        <Avatar name={u.full_name} size={32} />
                        <div>
                          <div className="font-semibold text-sm">{u.full_name}</div>
                          <div className="text-xs text-muted">{u.email}</div>
                        </div>
                      </div>
                    </td>
                    <td className="py-4 px-5">
                      {sub(u) ? (
                        <Badge variant={sub(u)!.plan === 'yearly' ? 'gold' : 'blue'} className="capitalize">{sub(u)!.plan}</Badge>
                      ) : <span className="text-xs text-muted">—</span>}
                    </td>
                    <td className="py-4 px-5">
                      {sub(u) ? (
                        <Badge variant={statusVariant(sub(u)!.status)}>● {sub(u)!.status}</Badge>
                      ) : <Badge variant="gray">No sub</Badge>}
                    </td>
                    <td className="py-4 px-5">
                      {sub(u)?.charities ? (
                        <div className="flex items-center gap-1.5 text-xs">
                          <div className="w-2 h-2 rounded-full" style={{ background: (sub(u)!.charities as { color: string }).color }} />
                          {(sub(u)!.charities as { name: string }).name.split(' ')[0]}
                        </div>
                      ) : <span className="text-xs text-muted">—</span>}
                    </td>
                    <td className="py-4 px-5 text-xs text-muted">
                      {new Date(u.created_at).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' })}
                    </td>
                    <td className="py-4 px-5">
                      <Button variant="ghost" size="sm" onClick={() => setSelectedUser(u)}>👁 View</Button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
            {users.length === 0 && (
              <div className="text-center text-muted text-sm py-10">No users found.</div>
            )}
          </div>
        )}
      </Card>

      {/* User Detail Modal */}
      <Modal
        open={!!selectedUser}
        onClose={() => setSelectedUser(null)}
        title={selectedUser?.full_name || ''}
        subtitle={selectedUser?.email}
      >
        {selectedUser && (
          <div>
            <div className="grid grid-cols-2 gap-3 mb-5">
              {[
                ['Role', selectedUser.role],
                ['Plan', sub(selectedUser)?.plan || '—'],
                ['Status', sub(selectedUser)?.status || '—'],
                ['Charity %', sub(selectedUser) ? `${sub(selectedUser)!.charity_percentage}%` : '—'],
                ['Scores', selectedUser.scores?.length || 0],
                ['Joined', new Date(selectedUser.created_at).toLocaleDateString('en-GB')],
              ].map(([k, v]) => (
                <div key={String(k)} className="bg-surface2 rounded-xl p-3">
                  <div className="text-xs text-muted mb-1">{k}</div>
                  <div className="font-semibold text-sm capitalize">{String(v)}</div>
                </div>
              ))}
            </div>
            {selectedUser.scores?.length > 0 && (
              <div>
                <div className="font-head text-sm font-bold mb-3">Scores</div>
                <div className="space-y-2">
                  {selectedUser.scores.slice(0, 5).map((sc) => (
                    <div key={sc.id} className="flex items-center gap-3 bg-surface2 rounded-xl p-3">
                      <div className="w-10 h-10 rounded-full bg-surface border border-border flex items-center justify-center font-head font-bold text-sm">{sc.score}</div>
                      <div className="text-sm">{new Date(sc.played_date).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' })}</div>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}
      </Modal>

      {toast && (
        <div className="fixed bottom-6 right-6 bg-surface border border-accent/40 rounded-xl px-5 py-3 text-sm animate-slide-in shadow-2xl">✅ {toast}</div>
      )}
    </div>
  )
}
