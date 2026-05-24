'use client'

import { useState } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import {
  User,
  Plus,
  ChevronDown,
  LayoutDashboard,
  Package,
  MessageSquare,
  LogOut,
} from 'lucide-react'
import toast from 'react-hot-toast'
import { cn } from '@/lib/utils/cn'
import { useAuth } from '@/hooks/useAuth'
import Avatar from '@/components/ui/Avatar'
import { createClient } from '@/lib/supabase/client'

const DROPDOWN_LINKS = [
  { icon: LayoutDashboard, label: 'Dashboard', href: '/dashboard' },
  { icon: Package, label: 'My Listings', href: '/dashboard/listings' },
  { icon: MessageSquare, label: 'My Leads', href: '/dashboard/leads' },
  { icon: User, label: 'Profile', href: '/dashboard/profile' },
]

export default function HeaderAuthSection() {
  const router = useRouter()
  const { user, profile, loading } = useAuth()
  const [open, setOpen] = useState(false)

  const signOut = async () => {
    const supabase = createClient()
    await supabase.auth.signOut()
    setOpen(false)
    router.push('/')
    router.refresh()
    toast.success('Signed out successfully')
  }

  if (loading) {
    return (
      <div className="flex items-center gap-2">
        <div className="h-8 w-16 bg-gray-100 rounded-button animate-pulse hidden sm:block" />
        <div className="h-8 w-8 bg-gray-100 rounded-full animate-pulse" />
      </div>
    )
  }

  if (user && !profile) {
    return (
      <Link
        href="/login"
        className="flex items-center gap-1.5 bg-amber-50 border border-amber-200 text-amber-800 text-xs font-medium px-3 py-2 rounded-xl hover:bg-amber-100 transition-colors min-h-[44px]"
      >
        Complete your profile →
      </Link>
    )
  }

  return (
    <div className="flex items-center gap-2">
      <Link
        href="/post"
        className="hidden sm:inline-flex items-center gap-1.5 bg-accent text-white text-sm font-medium px-3 py-2 rounded-button hover:bg-accent/90 transition-colors touch-target"
      >
        <Plus className="h-4 w-4" />
        <span className="hidden lg:inline">Post Free</span>
      </Link>

      {user ? (
        <div className="relative">
          <button
            onClick={() => setOpen((p) => !p)}
            className="flex items-center gap-2 hover:bg-gray-50 rounded-xl px-2 py-1.5 transition-colors min-h-[44px]"
          >
            <Avatar alt={profile?.name ?? user.phone ?? 'U'} size="sm" />
            <ChevronDown
              className={cn(
                'w-3.5 h-3.5 text-gray-500 transition-transform duration-200',
                open && 'rotate-180'
              )}
            />
          </button>

          {open && (
            <>
              <div
                className="fixed inset-0 z-40"
                onClick={() => setOpen(false)}
              />
              <div className="absolute right-0 top-full mt-1 w-52 bg-white border border-gray-200 rounded-xl shadow-lg py-1 z-50">
                <div className="px-4 py-2.5 border-b border-gray-100">
                  <p className="font-semibold text-sm text-gray-900 truncate">
                    {profile?.name ?? 'User'}
                  </p>
                  <p className="text-xs text-gray-500 truncate">
                    {user.phone ?? ''}
                  </p>
                </div>

                {DROPDOWN_LINKS.map((item) => (
                  <Link
                    key={item.href}
                    href={item.href}
                    onClick={() => setOpen(false)}
                    className="flex items-center gap-3 px-4 py-2.5 hover:bg-gray-50 text-sm text-gray-700 transition-colors"
                  >
                    <item.icon className="w-4 h-4 text-gray-500" />
                    {item.label}
                  </Link>
                ))}

                <div className="border-t border-gray-100 mt-1">
                  <button
                    onClick={signOut}
                    className="flex items-center gap-3 px-4 py-2.5 hover:bg-red-50 text-sm text-red-600 transition-colors w-full text-left"
                  >
                    <LogOut className="w-4 h-4" />
                    Sign Out
                  </button>
                </div>
              </div>
            </>
          )}
        </div>
      ) : (
        <Link
          href="/login"
          className="flex items-center gap-1.5 text-sm text-muted hover:text-dark transition-colors px-2 py-1.5 min-h-[44px]"
        >
          <User className="h-4 w-4" />
          <span className="hidden lg:block">Login</span>
        </Link>
      )}
    </div>
  )
}
