import { redirect } from 'next/navigation'
import { createClient } from '@/lib/supabase/server'
import AdminSidebar from '@/components/admin/AdminSidebar'
import AdminMobileNav from '@/components/admin/AdminMobileNav'

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()

  if (!user) redirect('/login')

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const { data: userData } = await (supabase as any)
    .from('users')
    .select('user_type, name')
    .eq('id', user.id)
    .single()

  if (userData?.user_type !== 'admin') redirect('/dashboard')

  return (
    <div className="min-h-screen bg-gray-50 flex">
      <AdminSidebar adminName={(userData?.name as string | null) ?? 'Admin'} />
      <div className="flex-1 lg:ml-60 min-w-0">
        <div className="p-4 sm:p-6 lg:p-8 pb-24 lg:pb-8">{children}</div>
      </div>
      <AdminMobileNav />
    </div>
  )
}
