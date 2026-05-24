import { redirect } from 'next/navigation'
import { createClient } from '@/lib/supabase/server'
import ProfileTabs from './ProfileTabs'

export const dynamic = 'force-dynamic'

export default async function ProfilePage() {
  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()

  if (!user) redirect('/login?redirect=/dashboard/profile')

  const [userRes, sellerRes] = await Promise.all([
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    (supabase as any)
      .from('users')
      .select('id, name, email, phone, city, user_type, whatsapp, avatar_url')
      .eq('id', user.id)
      .single(),
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    (supabase as any)
      .from('seller_profiles')
      .select(
        'id, display_name, bio, rating, review_count, total_listings, member_since, subscription_tier, subscription_expires_at'
      )
      .eq('user_id', user.id)
      .maybeSingle(),
  ])

  return (
    <div>
      <div className="mb-6">
        <h1 className="font-display font-bold text-2xl text-gray-900">Profile Settings</h1>
        <p className="text-sm text-gray-500 mt-1">Manage your account and seller profile</p>
      </div>

      <ProfileTabs userProfile={userRes.data} sellerProfile={sellerRes.data} userId={user.id} />
    </div>
  )
}
