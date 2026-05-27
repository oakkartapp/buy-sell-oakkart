'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { useEffect, useState } from 'react'
import {
  LayoutDashboard,
  ClipboardList,
  ShieldCheck,
  Flag,
  Users,
  Settings,
  BarChart3,
  DollarSign,
  Shield,
} from 'lucide-react'
import { cn } from '@/lib/utils/cn'
import { createClient } from '@/lib/supabase/client'

interface Counts {
  listings: number
  badges: number
  reports: number
}

type CountKey = keyof Counts

interface NavItem {
  href: string
  label: string
  icon: React.ComponentType<{ className?: string }>
  exact?: boolean
  countKey?: CountKey
}

interface NavSection {
  label: string
  items: NavItem[]
}

const NAV: NavSection[] = [
  {
    label: 'Overview',
    items: [
      { href: '/admin', label: 'Command Center', icon: LayoutDashboard, exact: true },
    ],
  },
  {
    label: 'Moderation',
    items: [
      { href: '/admin/listings', label: 'Listings', icon: ClipboardList, countKey: 'listings' },
      { href: '/admin/trust', label: 'Trust Badges', icon: ShieldCheck, countKey: 'badges' },
      { href: '/admin/reports', label: 'Reports', icon: Flag, countKey: 'reports' },
    ],
  },
  {
    label: 'Users',
    items: [
      { href: '/admin/users', label: 'User Lookup', icon: Users },
    ],
  },
  {
    label: 'Platform',
    items: [
      { href: '/admin/settings', label: 'Feature Toggles', icon: Settings },
      { href: '/admin/analytics', label: 'Analytics', icon: BarChart3 },
      { href: '/admin/revenue', label: 'Revenue', icon: DollarSign },
    ],
  },
]

export default function AdminSidebar({ adminName }: { adminName: string }) {
  const pathname = usePathname()
  const [counts, setCounts] = useState<Counts>({ listings: 0, badges: 0, reports: 0 })

  useEffect(() => {
    const supabase = createClient()
    const fetchCounts = async () => {
      try {
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        const s = supabase as any
        const [listingsRes, badgesRes, reportsRes] = await Promise.all([
          s.from('listings').select('id', { count: 'exact', head: true }).eq('status', 'pending'),
          s.from('reports').select('id', { count: 'exact', head: true })
            .eq('reason', 'community_verification_request').eq('status', 'pending'),
          s.from('reports').select('id', { count: 'exact', head: true })
            .neq('reason', 'community_verification_request').eq('status', 'pending'),
        ])
        setCounts({
          listings: (listingsRes.count as number | null) ?? 0,
          badges: (badgesRes.count as number | null) ?? 0,
          reports: (reportsRes.count as number | null) ?? 0,
        })
      } catch {
        // badge counts are non-critical
      }
    }
    fetchCounts()
  }, [pathname])

  return (
    <aside className="hidden lg:flex flex-col w-60 fixed top-0 left-0 h-full bg-white border-r border-gray-200 z-30">
      {/* Brand */}
      <div className="p-5 border-b border-gray-200">
        <div className="flex items-center gap-2.5">
          <div className="w-8 h-8 bg-primary rounded-lg flex items-center justify-center shrink-0">
            <Shield className="w-4 h-4 text-white" />
          </div>
          <div className="min-w-0">
            <p className="font-display font-bold text-sm text-gray-900">Oakkart Admin</p>
            <p className="text-xs text-gray-400 truncate">{adminName}</p>
          </div>
        </div>
      </div>

      {/* Nav */}
      <nav className="flex-1 overflow-y-auto p-3 space-y-5">
        {NAV.map((section) => (
          <div key={section.label}>
            <p className="text-[10px] font-bold text-gray-400 uppercase tracking-wider px-3 mb-1.5">
              {section.label}
            </p>
            <div className="space-y-0.5">
              {section.items.map((item) => {
                const isActive = item.exact
                  ? pathname === item.href
                  : pathname.startsWith(item.href)
                const badge = item.countKey ? counts[item.countKey] : undefined
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    className={cn(
                      'flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-colors',
                      isActive
                        ? 'bg-primary/10 text-primary'
                        : 'text-gray-600 hover:bg-gray-50 hover:text-gray-900'
                    )}
                  >
                    <item.icon
                      className={cn('w-4 h-4 shrink-0', isActive ? 'text-primary' : 'text-gray-400')}
                    />
                    <span className="flex-1">{item.label}</span>
                    {badge !== undefined && badge > 0 && (
                      <span className="bg-red-500 text-white text-[10px] font-bold px-1.5 py-0.5 rounded-full min-w-[18px] text-center leading-none">
                        {badge > 99 ? '99+' : badge}
                      </span>
                    )}
                  </Link>
                )
              })}
            </div>
          </div>
        ))}
      </nav>

      {/* Footer */}
      <div className="p-4 border-t border-gray-200">
        <Link
          href="/dashboard"
          className="text-xs text-gray-400 hover:text-gray-600 transition-colors flex items-center gap-1.5"
        >
          ← Back to Dashboard
        </Link>
      </div>
    </aside>
  )
}
