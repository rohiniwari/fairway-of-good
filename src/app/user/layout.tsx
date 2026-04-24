import { redirect } from 'next/navigation'
import { createClient } from '@/lib/supabase/server'
import Navbar from '@/components/public/Navbar'
import Sidebar from '@/components/dashboard/Sidebar'

export default async function UserLayout({ children }: { children: React.ReactNode }) {
  const supabase = createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) redirect('/login')

  const { data: profile } = await supabase
    .from('profiles').select('*').eq('id', user.id).single()
  if (!profile) redirect('/login')

  return (
    <>
      <Navbar user={profile} />
      <div className="flex pt-16 min-h-screen">
        <Sidebar isAdmin={false} profile={profile} />
        <main className="flex-1 p-8 overflow-x-hidden max-w-[calc(100%-240px)]">
          {children}
        </main>
      </div>
    </>
  )
}
