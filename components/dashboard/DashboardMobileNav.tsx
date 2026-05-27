'use client'

import Link from 'next/link'
import { usePathname, useSearchParams } from 'next/navigation'
import { useEffect, useMemo, useState } from 'react'
import { Heart, Package, Plus, MessageSquare, User, LayoutDashboard, Store, Wrench } from 'lucide-react'
import { cn } from '@/lib/utils/cn'
import { useAuth } from '@/hooks/useAuth'
import { createClient } from '@/lib/supabase/client'

interface NavItem {
  icon: React.ComponentType<{ className?: string }>
  label: string
  href: string
  isAction: boolean
  badgeKey?: 'pending' | 'leads'
}

export default function DashboardMobileNav() {
  const pathname = usePathname()
  const searchParams = useSearchParams()
  const { user, profile, hasProviderProfile, hasSellerProfile } = useAuth()
  const supabase = useMemo(() => createClient(), [])
  const activeTab = searchParams.get('tab')

  const [pendingCount, setPendingCount] = useState(0)
  const [unreadLeads, setUnreadLeads] = useState(0)

  useEffect(() => {
    if (!user) return
    const fetchBadges = async () => {
      try {
        const [pendingRes, leadsRes] = await Promise.all([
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
        setPendingCount((pendingRes.count as number | null) ?? 0)
        setUnreadLeads((leadsRes.count as number | null) ?? 0)
      } catch {
        // badge counts are non-critical
      }
    }
    fetchBadges()
  }, [user, supabase])

  const getBadge = (key?: 'pending' | 'leads') => {
    if (key === 'pending') return pendingCount > 0 ? pendingCount : undefined
    if (key === 'leads') return unreadLeads > 0 ? unreadLeads : undefined
    return undefined
  }

  // Derive active profile from tab param or has_* flags
  const activeProfile =
    activeTab === 'provider' && hasProviderProfile ? 'provider'
    : activeTab === 'business' ? 'business'
    : activeTab === 'seller' && hasSellerProfile ? 'seller'
    : activeTab === 'buyer' ? 'buyer'
    : hasProviderProfile ? 'provider'
    : hasSellerProfile ? 'seller'
    : 'buyer'

  const isBuyerOnly = activeProfile === 'buyer' && !profile?.user_type

  const NAV_ITEMS: NavItem[] = activeProfile === 'business'
    ? [
        { icon: LayoutDashboard, label: 'Home', href: '/dashboard?tab=business', isAction: false },
        { icon: Store, label: 'Profile', href: '/dashboard/profile', isAction: false },
        { icon: Package, label: 'Products', href: '/dashboard/products', isAction: false },
        { icon: MessageSquare, label: 'Enquiries', href: '/dashboard/leads', isAction: false, badgeKey: 'leads' },
        { icon: User, label: 'Account', href: '/dashboard/subscription', isAction: false },
      ]
    : activeProfile === 'provider'
    ? [
        { icon: LayoutDashboard, label: 'Home', href: '/dashboard?tab=provider', isAction: false },
        { icon: Package, label: 'Packages', href: '/dashboard/provider/packages', isAction: false },
        { icon: Plus, label: 'Add', href: '/dashboard/provider/packages', isAction: true },
        { icon: MessageSquare, label: 'Leads', href: '/dashboard/leads', isAction: false, badgeKey: 'leads' },
        { icon: Wrench, label: 'Profile', href: '/dashboard/provider/profile', isAction: false },
      ]
    : activeProfile === 'seller'
    ? [
        { icon: Heart, label: 'Saved', href: '/dashboard/wishlist', isAction: false },
        { icon: Package, label: 'Listings', href: '/dashboard/listings', isAction: false, badgeKey: 'pending' },
        { icon: Plus, label: 'Post', href: '/post', isAction: true },
        { icon: MessageSquare, label: 'Leads', href: '/dashboard/leads', isAction: false, badgeKey: 'leads' },
        { icon: User, label: 'Profile', href: '/dashboard/profile', isAction: false },
      ]
    : isBuyerOnly
    ? [
        { icon: LayoutDashboard, label: 'Home', href: '/dashboard', isAction: false },
        { icon: Heart, label: 'Saved', href: '/dashboard/wishlist', isAction: false },
        { icon: User, label: 'Profile', href: '/dashboard/profile', isAction: false },
      ]
    : [
        { icon: LayoutDashboard, label: 'Home', href: '/dashboard', isAction: false },
        { icon: Heart, label: 'Saved', href: '/dashboard/wishlist', isAction: false },
        { icon: User, label: 'Profile', href: '/dashboard/profile', isAction: false },
      ]

  return (
    <>
      <nav className="fixed bottom-0 left-0 right-0 bg-white border-t border-gray-200 lg:hidden z-40">
        <div className="flex h-16">
          {NAV_ITEMS.map((item) => {
            const badge = getBadge(item.badgeKey)
            const [hrefPath, hrefQuery] = item.href.split('?')
            const hrefParams = new URLSearchParams(hrefQuery ?? '')
            const isActive =
              pathname === hrefPath &&
              (!hrefQuery || searchParams.get('tab') === hrefParams.get('tab'))
            return (
              <Link
                key={item.href + item.label}
                href={item.href}
                className={cn(
                  'flex-1 flex flex-col items-center justify-center gap-1 transition-colors',
                  item.isAction && 'relative -top-3'
                )}
              >
                {item.isAction ? (
                  <div className="w-12 h-12 bg-primary rounded-full flex items-center justify-center shadow-lg shadow-primary/30">
                    <item.icon className="w-5 h-5 text-white" />
                  </div>
                ) : (
                  <>
                    <div className="relative">
                      <item.icon
                        className={cn(
                          'w-5 h-5',
                          isActive ? 'text-primary' : 'text-gray-400'
                        )}
                      />
                      {badge !== undefined && (
                        <span className="absolute -top-1.5 -right-1.5 bg-primary text-white text-[9px] font-bold min-w-[14px] h-3.5 flex items-center justify-center rounded-full px-0.5">
                          {badge > 9 ? '9+' : badge}
                        </span>
                      )}
                    </div>
                    <span
                      className={cn(
                        'text-[10px] font-medium',
                        isActive ? 'text-primary' : 'text-gray-500'
                      )}
                    >
                      {item.label}
                    </span>
                  </>
                )}
              </Link>
            )
          })}
        </div>
      </nav>
      {/* Spacer so content isn't hidden behind mobile nav */}
      <div className="h-16 lg:hidden" />
    </>
  )
}
