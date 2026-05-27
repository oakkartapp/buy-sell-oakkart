import { redirect } from 'next/navigation'
import Link from 'next/link'
import { createClient } from '@/lib/supabase/server'
import SellerDashboard from '@/components/dashboard/SellerDashboard'
import BuyerDashboard from '@/components/dashboard/BuyerDashboard'
import BusinessDashboard from '@/components/dashboard/BusinessDashboard'
import ProviderDashboard from '@/components/dashboard/ProviderDashboard'
import ProfileSwitcher from '@/components/dashboard/ProfileSwitcher'
import type { RecentListingData } from '@/components/dashboard/RecentListings'
import type { RecentLeadData } from '@/components/dashboard/RecentLeads'

export const dynamic = 'force-dynamic'

type Props = {
  searchParams: { tab?: string }
}

export default async function DashboardPage({ searchParams }: Props) {
  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()

  if (!user) redirect('/login?redirect=/dashboard')

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const { data: userRow } = await (supabase as any)
    .from('users')
    .select('id, name, phone, city, user_type, whatsapp, has_seller_profile, has_provider_profile, has_business_profile')
    .eq('id', user.id)
    .single()

  const userProfile = userRow as {
    id: string
    name: string | null
    phone: string | null
    city: string | null
    user_type: string | null
    whatsapp: string | null
    has_seller_profile: boolean
    has_provider_profile: boolean
    has_business_profile: boolean
  } | null

  const hasSeller = userProfile?.has_seller_profile ?? false
  const hasProvider = userProfile?.has_provider_profile ?? false
  const hasBusiness = userProfile?.has_business_profile ?? false
  const firstName = userProfile?.name?.split(' ')[0] ?? 'there'
  const userName = userProfile?.name ?? firstName
  const userCity = userProfile?.city ?? 'Mumbai'

  // Determine active profile from URL param or smart default
  const requestedTab = searchParams.tab
  const activeProfile =
    requestedTab === 'seller' && hasSeller ? 'seller'
    : requestedTab === 'provider' && hasProvider ? 'provider'
    : requestedTab === 'business' && hasBusiness ? 'business'
    : requestedTab === 'buyer' ? 'buyer'
    : hasProvider ? 'provider'
    : hasSeller ? 'seller'
    : hasBusiness ? 'business'
    : 'buyer'

  // ─── PROVIDER DASHBOARD ─────────────────────────────────────────────────────
  let providerContent: React.ReactNode = null
  if (activeProfile === 'provider') {
    const [providerRes, leadsRes] = await Promise.all([
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      (supabase as any)
        .from('service_providers')
        .select('id, slug, business_name, service_category, whatsapp, areas_served, portfolio_photos, rating, review_count, total_bookings, is_verified, subscription_tier')
        .eq('user_id', user.id)
        .maybeSingle(),

      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      (supabase as any)
        .from('leads')
        .select('id, requirement_title, buyer_whatsapp, city, created_at, status', { count: 'exact' })
        .contains('matched_providers', [user.id])
        .eq('status', 'open')
        .order('created_at', { ascending: false })
        .limit(3),
    ])

    const providerProfile = providerRes.data as {
      id: string
      slug: string
      business_name: string
      service_category: string | null
      whatsapp: string | null
      areas_served: string[]
      portfolio_photos: string[]
      rating: number | null
      review_count: number
      total_bookings: number
      is_verified: boolean
      subscription_tier: string
    } | null

    if (!providerProfile) {
      redirect('/dashboard/provider/setup')
    }

    // Fetch packages count now that we have the provider id
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const { count: pkgCount } = await (supabase as any)
      .from('service_packages')
      .select('id', { count: 'exact', head: true })
      .eq('provider_id', providerProfile.id)
      .eq('is_available', true)

    providerContent = (
      <ProviderDashboard
        firstName={firstName}
        providerProfile={providerProfile}
        packagesCount={(pkgCount as number | null) ?? 0}
        leadsCount={(leadsRes.count as number | null) ?? 0}
        recentLeads={(leadsRes.data ?? []) as RecentLeadData[]}
      />
    )
  }

  // ─── BUSINESS DASHBOARD ─────────────────────────────────────────────────────
  let businessContent: React.ReactNode = null
  if (activeProfile === 'business') {
    const [businessRes, enquiriesRes, productsRes] = await Promise.all([
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      (supabase as any)
        .from('business_profiles')
        .select('id, slug, business_name, category, description, whatsapp, logo_url, gst_number, is_export_ready, is_verified, subscription_tier, views_count, review_count')
        .eq('user_id', user.id)
        .maybeSingle(),

      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      (supabase as any)
        .from('leads')
        .select('id', { count: 'exact', head: true })
        .contains('matched_providers', [user.id])
        .eq('status', 'open'),

      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      (supabase as any)
        .from('products')
        .select('id', { count: 'exact', head: true })
        .eq('business_id', user.id)
        .eq('status', 'active'),
    ])

    const businessProfile = businessRes.data as {
      id: string
      slug: string
      business_name: string
      category: string | null
      description: string | null
      whatsapp: string | null
      logo_url: string | null
      gst_number: string | null
      is_export_ready: boolean
      is_verified: boolean
      subscription_tier: 'free' | 'basic' | 'pro' | 'premium'
      views_count: number
      review_count: number
    } | null

    if (!businessProfile) {
      redirect('/dashboard/business/setup')
    }

    const score =
      (businessProfile.business_name ? 20 : 0) +
      (businessProfile.description ? 20 : 0) +
      (businessProfile.whatsapp ? 20 : 0) +
      (businessProfile.gst_number ? 20 : 0) +
      (businessProfile.logo_url ? 10 : 0) +
      (businessProfile.review_count > 0 ? 10 : 0)

    businessContent = (
      <BusinessDashboard
        firstName={firstName}
        businessProfile={businessProfile}
        enquiriesCount={(enquiriesRes.count as number | null) ?? 0}
        productsCount={(productsRes.count as number | null) ?? 0}
        profileScore={Math.min(score, 100)}
      />
    )
  }

  // ─── SELLER DASHBOARD ───────────────────────────────────────────────────────
  let sellerContent: React.ReactNode = null
  if (activeProfile === 'seller') {
    const [listingsResult, leadsResult, profileResult, viewsResult] = await Promise.all([
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      (supabase as any)
        .from('listings')
        .select('id, title, slug, photos, price, is_free, status, views_count, created_at', { count: 'exact' })
        .eq('seller_id', user.id)
        .order('created_at', { ascending: false })
        .limit(3),

      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      (supabase as any)
        .from('leads')
        .select('id, requirement_title, buyer_whatsapp, city, created_at, status', { count: 'exact' })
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
    ])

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
    const activeCount = (viewsResult.count as number | null) ?? 0
    const totalViews =
      (viewsResult.data as { views_count: number }[] | null)?.reduce(
        (sum, l) => sum + (l.views_count || 0),
        0
      ) ?? 0

    let profileScore = 0
    if (userProfile?.name) profileScore += 20
    if (sellerProfile?.display_name) profileScore += 10
    if (userProfile?.phone) profileScore += 20
    if (sellerProfile?.rating) profileScore += 10
    if ((sellerProfile?.total_listings ?? 0) > 0) profileScore += 20
    if ((sellerProfile?.review_count ?? 0) > 0) profileScore += 20
    profileScore = Math.min(profileScore, 100)

    sellerContent = (
      <SellerDashboard
        firstName={firstName}
        profileScore={profileScore}
        activeCount={activeCount}
        totalViews={totalViews}
        leadsCount={leadsCount}
        recentListings={recentListings}
        recentLeads={recentLeads}
        userProfile={userProfile}
        sellerProfile={sellerProfile}
      />
    )
  }

  // ─── BUYER DASHBOARD ────────────────────────────────────────────────────────
  let buyerContent: React.ReactNode = null
  if (activeProfile === 'buyer') {
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const { count: savedCount } = await (supabase as any)
      .from('saved_listings')
      .select('id', { count: 'exact', head: true })
      .eq('user_id', user.id)

    buyerContent = (
      <BuyerDashboard
        firstName={firstName}
        savedCount={(savedCount as number | null) ?? 0}
      />
    )
  }

  const profileScore =
    (userProfile?.name ? 34 : 0) +
    (userProfile?.city ? 33 : 0) +
    (userProfile?.whatsapp ? 33 : 0)

  return (
    <div className="space-y-0">
      {profileScore < 100 && (
        <div className="bg-amber-50 border border-amber-200 rounded-2xl p-4 mb-4 flex items-center justify-between gap-4">
          <div className="flex-1 min-w-0">
            <p className="text-sm font-semibold text-amber-900">
              Your profile is {profileScore}% complete — complete it to get 3× more responses
            </p>
            <div className="mt-2 h-1.5 w-full bg-amber-200 rounded-full overflow-hidden">
              <div
                className="h-full bg-amber-500 rounded-full transition-all"
                style={{ width: `${profileScore}%` }}
              />
            </div>
          </div>
          <Link
            href="/dashboard/profile"
            className="shrink-0 text-xs font-semibold text-amber-800 border border-amber-300 bg-white px-3 py-1.5 rounded-lg hover:bg-amber-50 transition-colors"
          >
            Complete →
          </Link>
        </div>
      )}
      <ProfileSwitcher
        userId={user.id}
        userName={userName}
        userCity={userCity}
        hasSeller={hasSeller}
        hasProvider={hasProvider}
        hasBusiness={hasBusiness}
        activeProfile={activeProfile}
      />
      {activeProfile === 'buyer' && buyerContent}
      {activeProfile === 'seller' && sellerContent}
      {activeProfile === 'provider' && providerContent}
      {activeProfile === 'business' && businessContent}
    </div>
  )
}
