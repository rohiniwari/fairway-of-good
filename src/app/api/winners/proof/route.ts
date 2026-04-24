import { NextRequest, NextResponse } from 'next/server'
import { createClient, createAdminClient } from '@/lib/supabase/server'

export async function POST(req: NextRequest) {
  const supabase = createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  const formData = await req.formData()
  const file = formData.get('proof') as File
  const winnerId = formData.get('winner_id') as string

  if (!file || !winnerId)
    return NextResponse.json({ error: 'proof file and winner_id required' }, { status: 400 })

  // Verify this winner belongs to user
  const adminSupabase = createAdminClient()
  const { data: winner } = await adminSupabase
    .from('winners').select('user_id, status').eq('id', winnerId).single()

  if (!winner || winner.user_id !== user.id)
    return NextResponse.json({ error: 'Not found' }, { status: 404 })
  if (winner.status !== 'pending')
    return NextResponse.json({ error: 'Already processed' }, { status: 409 })

  // Upload to Supabase Storage
  const ext = file.name.split('.').pop()
  const path = `proofs/${user.id}/${winnerId}.${ext}`
  const bytes = await file.arrayBuffer()

  const { error: uploadError } = await adminSupabase.storage
    .from('winner-proofs')
    .upload(path, bytes, { contentType: file.type, upsert: true })

  if (uploadError)
    return NextResponse.json({ error: uploadError.message }, { status: 500 })

  const { data: { publicUrl } } = adminSupabase.storage
    .from('winner-proofs').getPublicUrl(path)

  // Update winner record
  await adminSupabase.from('winners').update({
    proof_url: publicUrl,
    proof_submitted_at: new Date().toISOString(),
  }).eq('id', winnerId)

  return NextResponse.json({ proof_url: publicUrl })
}
