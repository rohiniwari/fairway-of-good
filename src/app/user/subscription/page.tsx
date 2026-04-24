import { createClient } from '@/lib/supabase/server'
import { redirect } from 'next/navigation'
import SubscriptionPageClient from './SubscriptionClient'

export default async function SubscriptionPage() {
  const supabase = createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) redirect('/login')

  const { data: sub } = await supabase
    .from('subscriptions')
    .select('*')
    .eq('user_id', user.id)
    .single()

  return <SubscriptionPageClient subscription={sub} />
}
