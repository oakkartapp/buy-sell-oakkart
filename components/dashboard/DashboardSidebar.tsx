'use client'

import Link from 'next/link'
import { usePathname, useSearchParams } from 'next/navigation'
import { useEffect, useMemo, useState } from 'react'
import { LayoutDashboard, Package, MessageSquare, Heart, User, Store, CreditCard, Wrench } from 'lucide-react'
import { cn } from '@/lib/utils/cn'
import Avatar from '@/components/ui/Avatar'
import { useAuth } from '@/hooks/useAuth'
import { createClient } from '@/lib/supabase/client'

interface SellerProfileData {
  display_name: string | null
  subscription_tier: 'free' | 'basic' | 'pro'
  rating: number | null
  total_listings: number
  review_count: number
}

interface ExtraUserData {
  avatar_url: string | null
}

function calcProfileScore(
  profile: { name: string | null; phone: string | null } | null,
  sellerProfile: SellerProfileData | null
): number {
  let score = 0
  if (profile?.name) score += 20
  if (sellerProfile?.display_name) score += 10
  if (profile?.phone) score += 20
  if (sellerProfile?.rating) score += 10
  if ((sellerProfile?.total_listings ?? 0) > 0) score += 20
  if ((sellerProfile?.review_count ?? 0) > 0) score += 20
  return Math.min(score, 100)
}

export default function DashboardSidebar() {
  const pathname = usePathname()
  const searchParams = useSearchParams()
  const { user, profile, hasProviderProfile, hasSellerProfile, hasBusinessProfile } = useAuth()
  const supabase = useMemo(() => createClient(), [])
  const activeTab = searchParams.get('tab') ?? null

  const [sellerProfile, setSellerProfile] = useState<SellerProfileData | null>(null)
  const [extraUser, setExtraUser] = useState<ExtraUserData | null>(null)
  const [pendingCount, setPendingCount] = useState(0)
  const [unreadLeads, setUnreadLeads] = useState(0)

  useEffect(() => {
    if (!user) return

    const fetchData = async () => {
      try {
      const [userRes, profileRes, pendingRes, leadsRes] = await Promise.all([
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        (supabase as any)
          .from('users')
          .select('avatar_url')
          .eq('id', user.id)
          .maybeSingle(),
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        (supabase as any)
          .from('seller_profiles')
          .select('display_name, subscription_tier, rating, total_listings, review_count')
          .eq('user_id', user.id)
          .maybeSingle(),
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        (supabase as any)
          .from('listings')
          .select('id', { count: 'exact', head: true })
          .eq('seller_id', user.id)
          .eq('status', 'pending'),
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        (supabase as any)
          .from('leads')
          .select('id', { count: 'exact', head: true })
          .contains('matched_providers', [user.id])
          .eq('status', 'open'),
      ])

      setExtraUser((userRes.data as ExtraUserData | null) ?? null)
      setSellerProfile((profileRes.data as SellerProfileData | null) ?? null)
      setPendingCount((pendingRes.count as number | null) ?? 0)
      setUnreadLeads((leadsRes.count as number | null) ?? 0)
      } catch (err) {
        console.error('Dashboard sidebar fetch failed:', err)
      }
    }

    fetchData()
  }, [user, supabase])

  const profileScore = calcProfileScore(profile, sellerProfile)
  const displayName = sellerProfile?.display_name || profile?.name || 'User'

  // Derive active section from URL tab param or has_* flags
  const activeProfile =
    activeTab === 'provider' && hasProviderProfile ? 'provider'
    : activeTab === 'business' && hasBusinessProfile ? 'business'
    : activeTab === 'seller' && hasSellerProfile ? 'seller'
    : activeTab === 'buyer' ? 'buyer'
    : hasProviderProfile ? 'provider'
    : hasSellerProfile ? 'seller'
    : hasBusinessProfile ? 'business'
    : 'buyer'

  type NavItem = { label: string; href: string; icon: React.ComponentType<{ className?: string }>; badge: number | undefined }

  const NAV_ITEMS: NavItem[] = activeProfile === 'business'
    ? [
        { label: 'Overview', href: '/dashboard?tab=business', icon: LayoutDashboard, badge: undefined },
        { label: 'My Profile', href: '/dashboard/profile', icon: Store, badge: undefined },
        { label: 'Products', href: '/dashboard/products', icon: Package, badge: undefined },
        { label: 'Enquiries', href: '/dashboard/leads', icon: MessageSquare, badge: unreadLeads > 0 ? unreadLeads : undefined },
        { label: 'Subscription', href: '/dashboard/subscription', icon: CreditCard, badge: undefined },
      ]
    : activeProfile === 'provider'
    ? [
        { label: 'Overview', href: '/dashboard?tab=provider', icon: LayoutDashboard, badge: undefined },
        { label: 'My Profile', href: '/dashboard/provider/profile', icon: Wrench, badge: undefined },
        { label: 'Packages', href: '/dashboard/provider/packages', icon: Package, badge: undefined },
        { label: 'Leads', href: '/dashboard/leads', icon: MessageSquare, badge: unreadLeads > 0 ? unreadLeads : undefined },
        { label: 'Subscription', href: '/dashboard/subscription', icon: CreditCard, badge: undefined },
      ]
    : activeProfile === 'seller'
    ? [
        { label: 'Overview', href: '/dashboard?tab=seller', icon: LayoutDashboard, badge: undefined },
        { label: 'My Listings', href: '/dashboard/listings', icon: Package, badge: pendingCount > 0 ? pendingCount : undefined },
        { label: 'Leads', href: '/dashboard/leads', icon: MessageSquare, badge: unreadLeads > 0 ? unreadLeads : undefined },
        { label: 'Saved', href: '/dashboard/wishlist', icon: Heart, badge: undefined },
        { label: 'Profile', href: '/dashboard/profile', icon: User, badge: undefined },
      ]
    : [
        { label: 'Overview', href: '/dashboard', icon: LayoutDashboard, badge: undefined },
        { label: 'Saved', href: '/dashboard/wishlist', icon: Heart, badge: undefined },
        { label: 'Profile', href: '/dashboard/profile', icon: User, badge: undefined },
      ]

  return (
    <aside className="w-56 shrink-0 hidden lg:block">
      <div className="sticky top-24 space-y-1">
        {/* User info card */}
        <div className="bg-white rounded-2xl border border-gray-200 p-4 mb-4">
          <div className="flex items-center gap-3">
            <Avatar src={extraUser?.avatar_url} alt={displayName} size="md" />
            <div className="min-w-0">
              <p className="font-semibold text-sm text-gray-900 truncate">{displayName}</p>
              <p className="text-xs text-gray-500 truncate">{profile?.city}</p>
            </div>
          </div>

          {/* Profile score bar */}
          <div className="mt-3">
            <div className="flex justify-between text-xs mb-1">
              <span className="text-gray-600">Profile Score</span>
              <span className="font-semibold text-primary">{profileScore}%</span>
            </div>
            <div className="h-1.5 bg-gray-200 rounded-full">
              <div
                className="h-full bg-primary rounded-full transition-all duration-500"
                style={{ width: `${profileScore}%` }}
              />
            </div>
          </div>
        </div>

        {/* Nav links */}
        {NAV_ITEMS.map((item) => {
          const [hrefPath, hrefQuery] = item.href.split('?')
          const hrefParams = new URLSearchParams(hrefQuery ?? '')
          const isActive =
            pathname === hrefPath &&
            (!hrefQuery || searchParams.get('tab') === hrefParams.get('tab'))
          return (
          <Link
            key={item.href}
            href={item.href}
            className={cn(
              'flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-colors duration-150',
              isActive
                ? 'bg-primary/10 text-primary'
                : 'text-gray-600 hover:bg-gray-100 hover:text-gray-900'
            )}
          >
            <item.icon
              className={cn(
                'w-4 h-4 shrink-0',
                isActive ? 'text-primary' : 'text-gray-400'
              )}
            />
            {item.label}
            {item.badge !== undefined && (
              <span className="ml-auto bg-primary text-white text-xs font-bold px-1.5 py-0.5 rounded-full min-w-[20px] text-center">
                {item.badge}
              </span>
            )}
          </Link>
          )
        })}

        {/* Upgrade CTA */}
        {activeProfile === 'business' ? (
          <div className="mt-4 bg-gradient-to-br from-primary/10 to-accent/10 border border-primary/20 rounded-2xl p-4">
            <p className="font-semibold text-xs text-gray-900 mb-1">Business Pro</p>
            <p className="text-xs text-gray-600 mb-3">
              Verified badge + featured placement + unlimited products
            </p>
            <Link
              href="/dashboard/subscription"
              className="block w-full bg-primary hover:bg-primary/90 text-white text-xs font-semibold py-2 rounded-lg text-center transition-colors"
            >
              See Plans →
            </Link>
          </div>
        ) : (activeProfile === 'seller' && (!sellerProfile || sellerProfile.subscription_tier === 'free')) && (
          <div className="mt-4 bg-gradient-to-br from-primary/10 to-accent/10 border border-primary/20 rounded-2xl p-4">
            <p className="font-semibold text-xs text-gray-900 mb-1">Upgrade to Pro</p>
            <p className="text-xs text-gray-600 mb-3">
              Unlimited listings + lead alerts + verified badge
            </p>
            <Link
              href="/dashboard/profile#subscription"
              className="block w-full bg-primary hover:bg-primary/90 text-white text-xs font-semibold py-2 rounded-lg text-center transition-colors"
            >
              See Plans →
            </Link>
          </div>
        )}
      </div>
    </aside>
  )
}
