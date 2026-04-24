import { createClient } from '@/lib/supabase/server'
import Navbar from '@/components/public/Navbar'
import HomepageClient from '@/components/public/HomepageClient'

export default async function HomePage() {
  const supabase = createClient()
  const { data: { user } } = await supabase.auth.getUser()

  let profile = null
  let isAdmin = false
  if (user) {
    const { data } = await supabase.from('profiles').select('*').eq('id', user.id).single()
    profile = data
    isAdmin = data?.role === 'admin'
  }

  const { data: charities } = await supabase
    .from('charities')
    .select('*, charity_events(*)')
    .eq('is_active', true)
    .order('is_featured', { ascending: false })

  const { data: latestDraw } = await supabase
    .from('draws')
    .select('*')
    .eq('status', 'published')
    .order('draw_date', { ascending: false })
    .limit(1)
    .single()

  const { count: activeUsers } = await supabase
    .from('subscriptions')
    .select('*', { count: 'exact', head: true })
    .eq('status', 'active')

  return (
    <>
      <Navbar user={profile} isAdmin={isAdmin} />
      <HomepageClient
        charities={charities || []}
        latestDraw={latestDraw}
        activeUsers={activeUsers || 0}
      />
    </>
  )
}
