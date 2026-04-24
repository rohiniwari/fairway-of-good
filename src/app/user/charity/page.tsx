import { createClient } from '@/lib/supabase/server'
import { redirect } from 'next/navigation'
import UserCharityClient from './CharityClient'

export default async function CharityPage() {
  const supabase = createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) redirect('/login')

  const [{ data: sub }, { data: charities }] = await Promise.all([
    supabase.from('subscriptions').select('*, charities(*)').eq('user_id', user.id).single(),
    supabase.from('charities').select('*, charity_events(*)').eq('is_active', true).order('is_featured', { ascending: false }),
  ])

  return <UserCharityClient subscription={sub} charities={charities || []} />
}
