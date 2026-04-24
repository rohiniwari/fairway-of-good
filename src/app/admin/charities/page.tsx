'use client'
import { useState, useEffect } from 'react'
import { Button, Card, Badge, Modal, Spinner } from '@/components/ui'

type Charity = { id: string; name: string; cause: string; description: string; color: string; is_featured: boolean; is_active: boolean; total_raised: number; charity_events: { id: string; title: string; event_date: string }[] }

export default function AdminCharitiesPage() {
  const [charities, setCharities] = useState<Charity[]>([])
  const [loading, setLoading] = useState(true)
  const [showForm, setShowForm] = useState(false)
  const [editing, setEditing] = useState<Charity | null>(null)
  const [form, setForm] = useState({ name: '', cause: '', description: '', color: '#7fff6e', is_featured: false })
  const [saving, setSaving] = useState(false)
  const [toast, setToast] = useState('')

  const showToast = (msg: string) => { setToast(msg); setTimeout(() => setToast(''), 3000) }

  const fetchCharities = async () => {
    setLoading(true)
    const res = await fetch('/api/charities')
    const data = await res.json()
    setCharities(data.charities || [])
    setLoading(false)
  }

  useEffect(() => { fetchCharities() }, [])

  const openEdit = (c: Charity) => {
    setEditing(c)
    setForm({ name: c.name, cause: c.cause, description: c.description || '', color: c.color, is_featured: c.is_featured })
    setShowForm(true)
  }

  const openAdd = () => {
    setEditing(null)
    setForm({ name: '', cause: '', description: '', color: '#7fff6e', is_featured: false })
    setShowForm(true)
  }

  const handleSave = async () => {
    if (!form.name || !form.cause) return
    setSaving(true)
    const res = await fetch('/api/admin/charities', {
      method: editing ? 'PUT' : 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(editing ? { id: editing.id, ...form } : form),
    })
    setSaving(false)
    if (res.ok) {
      showToast(editing ? 'Charity updated!' : 'Charity added!')
      setShowForm(false)
      fetchCharities()
    }
  }

  const handleDelete = async (id: string, name: string) => {
    if (!confirm(`Remove ${name}?`)) return
    await fetch('/api/admin/charities', {
      method: 'DELETE',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ id }),
    })
    showToast('Charity removed.')
    fetchCharities()
  }

  return (
    <div>
      <h1 className="font-head text-3xl font-extrabold mb-1">Charity Management</h1>
      <p className="text-muted text-sm mb-8">Manage charity listings and content</p>

      <div className="flex justify-end mb-4">
        <Button variant="primary" size="sm" onClick={openAdd}>+ Add Charity</Button>
      </div>

      {loading ? (
        <div className="flex justify-center py-12"><Spinner /></div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {charities.map(c => (
            <Card key={c.id} style={{ borderColor: c.color + '33' }}>
              <div className="flex items-start justify-between mb-3">
                <div className="flex gap-3 items-start">
                  <div className="w-10 h-10 rounded-xl flex items-center justify-center text-xl flex-shrink-0" style={{ background: c.color + '22' }}>❤️</div>
                  <div>
                    <div className="font-head font-bold">{c.name}</div>
                    <span className="text-xs text-muted">{c.cause}</span>
                    {c.is_featured && <Badge variant="gold" className="ml-2">★ Featured</Badge>}
                  </div>
                </div>
                <div className="flex gap-1">
                  <button onClick={() => openEdit(c)} className="p-2 text-muted hover:text-text transition-colors rounded-lg hover:bg-surface2">✏️</button>
                  <button onClick={() => handleDelete(c.id, c.name)} className="p-2 text-muted hover:text-accent3 transition-colors rounded-lg hover:bg-surface2">🗑️</button>
                </div>
              </div>
              {c.description && <p className="text-muted text-xs leading-relaxed mb-3">{c.description}</p>}
              <div className="flex items-center justify-between">
                <div className="font-head font-bold" style={{ color: c.color }}>£{(c.total_raised || 0).toLocaleString()} raised</div>
                <div className="flex items-center gap-1.5 text-xs text-muted">
                  <div className="w-2 h-2 rounded-full" style={{ background: c.color }} />
                  {c.color}
                </div>
              </div>
              {c.charity_events?.length > 0 && (
                <div className="mt-3 pt-3 border-t border-border">
                  <div className="text-xs text-muted mb-1.5">Events</div>
                  {c.charity_events.slice(0, 2).map(ev => (
                    <div key={ev.id} className="text-xs flex gap-1.5 mb-1">📅 {ev.title}</div>
                  ))}
                </div>
              )}
            </Card>
          ))}
        </div>
      )}

      <Modal
        open={showForm}
        onClose={() => setShowForm(false)}
        title={editing ? 'Edit Charity' : 'Add Charity'}
      >
        <div className="space-y-4">
          {[
            { label: 'Charity Name', key: 'name', placeholder: 'e.g. Cancer Research UK' },
            { label: 'Cause Type', key: 'cause', placeholder: 'e.g. Cancer Research' },
            { label: 'Description', key: 'description', placeholder: 'Short description' },
          ].map(field => (
            <div key={field.key} className="flex flex-col gap-1.5">
              <label className="text-xs font-medium text-muted uppercase tracking-wider">{field.label}</label>
              <input
                className="bg-surface2 border-2 border-border rounded-xl text-text text-sm px-4 py-3 outline-none focus:border-accent"
                placeholder={field.placeholder}
                value={(form as Record<string, string | boolean>)[field.key] as string}
                onChange={e => setForm(p => ({ ...p, [field.key]: e.target.value }))}
              />
            </div>
          ))}
          <div className="flex flex-col gap-1.5">
            <label className="text-xs font-medium text-muted uppercase tracking-wider">Brand Colour</label>
            <div className="flex gap-3 items-center">
              <input type="color" value={form.color} onChange={e => setForm(p => ({ ...p, color: e.target.value }))}
                className="w-12 h-10 rounded-lg border-2 border-border cursor-pointer bg-transparent" />
              <input className="bg-surface2 border-2 border-border rounded-xl text-text text-sm px-4 py-3 outline-none focus:border-accent flex-1"
                value={form.color} onChange={e => setForm(p => ({ ...p, color: e.target.value }))} />
            </div>
          </div>
          <label className="flex items-center gap-2 cursor-pointer">
            <input type="checkbox" checked={form.is_featured} onChange={e => setForm(p => ({ ...p, is_featured: e.target.checked }))} />
            <span className="text-sm">Featured on homepage</span>
          </label>
          <div className="grid grid-cols-2 gap-3 pt-1">
            <Button variant="secondary" onClick={() => setShowForm(false)}>Cancel</Button>
            <Button variant="primary" onClick={handleSave} loading={saving}>{editing ? 'Update' : 'Add Charity'}</Button>
          </div>
        </div>
      </Modal>

      {toast && (
        <div className="fixed bottom-6 right-6 bg-surface border border-accent/40 rounded-xl px-5 py-3 text-sm animate-slide-in shadow-2xl">✅ {toast}</div>
      )}
    </div>
  )
}
