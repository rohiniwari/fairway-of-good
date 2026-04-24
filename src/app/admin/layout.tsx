import { redirect } from 'next/navigation'
import { createClient } from '@/lib/supabase/server'
import Navbar from '@/components/public/Navbar'
import Sidebar from '@/components/dashboard/Sidebar'

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  const supabase = createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) redirect('/login')

  const { data: profile } = await supabase
    .from('profiles').select('*').eq('id', user.id).single()

  if (!profile || profile.role !== 'admin') redirect('/user')

  return (
    <>
      <Navbar user={profile} isAdmin />
      <div className="flex pt-16 min-h-screen">
        <Sidebar isAdmin profile={profile} />
        <main className="flex-1 p-8 overflow-x-hidden max-w-[calc(100%-240px)]">
          {children}
        </main>
      </div>
    </>
  )
}
