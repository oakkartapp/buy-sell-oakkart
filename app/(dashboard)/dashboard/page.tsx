import { redirect } from 'next/navigation'
import Link from 'next/link'
import { Plus } from 'lucide-react'
import { createClient } from '@/lib/supabase/server'
import ProfileCompletionWidget from '@/components/dashboard/ProfileCompletionWidget'
import QuickStatsRow from '@/components/dashboard/QuickStatsRow'
import RecentListings, { type RecentListingData } from '@/components/dashboard/RecentListings'
import RecentLeads, { type RecentLeadData } from '@/components/dashboard/RecentLeads'
import UpgradePrompt from '@/components/dashboard/UpgradePrompt'

export const dynamic = 'force-dynamic'

export default async function DashboardPage() {
  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()

  if (!user) redirect('/login?redirect=/dashboard')

  const [listingsResult, leadsResult, profileResult, viewsResult, userResult] = await Promise.all([
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    (supabase as any)
      .from('listings')
      .select('id, title, slug, photos, price, is_free, status, views_count, created_at', {
        count: 'exact',
      })
      .eq('seller_id', user.id)
      .order('created_at', { ascending: false })
      .limit(3),

    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    (supabase as any)
      .from('leads')
      .select('id, requirement_title, buyer_whatsapp, city, created_at, status', {
        count: 'exact',
      })
      .contains('matched_providers', [user.id])
      .eq('status', 'open')
      .order('created_at', { ascending: false })
      .limit(3),

    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    (supabase as any)
      .from('seller_profiles')
      .select('subscription_tier, rating, total_listings, review_count, display_name')
      .eq('user_id', user.id)
      .maybeSingle(),

    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    (supabase as any)
      .from('listings')
      .select('views_count', { count: 'exact' })
      .eq('seller_id', user.id)
      .eq('status', 'active'),

    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    (supabase as any)
      .from('users')
      .select('id, name, phone, city, user_type, whatsapp')
      .eq('id', user.id)
      .single(),
  ])

  const userProfile = userResult.data as {
    id: string
    name: string | null
    phone: string | null
    city: string | null
    user_type: string | null
    whatsapp: string | null
  } | null

  const sellerProfile = profileResult.data as {
    subscription_tier: 'free' | 'basic' | 'pro' | null
    rating: number | null
    total_listings: number | null
    review_count: number | null
    display_name: string | null
  } | null

  const recentListings = (listingsResult.data ?? []) as RecentListingData[]
  const recentLeads = (leadsResult.data ?? []) as RecentLeadData[]
  const leadsCount = (leadsResult.count as number | null) ?? 0

  const totalViews =
    (viewsResult.data as { views_count: number }[] | null)?.reduce(
      (sum, l) => sum + (l.views_count || 0),
      0
    ) ?? 0

  const activeCount = (viewsResult.count as number | null) ?? 0

  // Profile score calculation
  let profileScore = 0
  if (userProfile?.name) profileScore += 20
  if (sellerProfile?.display_name) profileScore += 10
  if (userProfile?.phone) profileScore += 20
  if (sellerProfile?.rating) profileScore += 10
  if ((sellerProfile?.total_listings ?? 0) > 0) profileScore += 20
  if ((sellerProfile?.review_count ?? 0) > 0) profileScore += 20
  profileScore = Math.min(profileScore, 100)

  const firstName = userProfile?.name?.split(' ')[0] ?? 'there'

  return (
    <div className="space-y-6">
      {/* Page header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="font-display font-bold text-2xl text-gray-900">My Dashboard</h1>
          <p className="text-sm text-gray-500 mt-1">Welcome back, {firstName}</p>
        </div>
        <Link
          href="/post"
          className="bg-primary hover:bg-primary/90 text-white font-semibold text-sm px-4 py-2.5 rounded-xl flex items-center gap-2 transition-colors"
        >
          <Plus className="w-4 h-4" />
          Post Listing
        </Link>
      </div>

      {/* Profile completion */}
      <ProfileCompletionWidget
        profile={userProfile}
        sellerProfile={sellerProfile}
        score={profileScore}
      />

      {/* Quick stats */}
      <QuickStatsRow
        activeListings={activeCount}
        totalViews={totalViews}
        leadsReceived={leadsCount}
        profileScore={profileScore}
      />

      {/* Recent listings */}
      <RecentListings listings={recentListings} />

      {/* Recent leads */}
      <RecentLeads leads={recentLeads} />

      {/* Upgrade prompt — free tier only */}
      {(!sellerProfile || sellerProfile.subscription_tier === 'free') && <UpgradePrompt />}
    </div>
  )
}
