'use client'

import { useState, useEffect, useRef } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import {
  ChevronDown,
  ClipboardList,
  Heart,
  Settings,
  Wrench,
  ShieldCheck,
  LogOut,
} from 'lucide-react'
import toast from 'react-hot-toast'
import { cn } from '@/lib/utils/cn'
import { createClient } from '@/lib/supabase/client'

interface Props {
  name: string
  avatar?: string
  email?: string
  isAdmin?: boolean
  isProvider?: boolean
}

export default function UserDropdown({ name, avatar, email, isAdmin = false, isProvider = false }: Props) {
  const router = useRouter()
  const [open, setOpen] = useState(false)
  const containerRef = useRef<HTMLDivElement>(null)

  // Close on Escape key
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setOpen(false)
    }
    document.addEventListener('keydown', onKey)
    return () => document.removeEventListener('keydown', onKey)
  }, [])

  const handleOpen = () => setOpen((prev) => !prev)

  const close = () => setOpen(false)

  const signOut = async () => {
    const supabase = createClient()
    await supabase.auth.signOut()
    document.cookie = 'oak_display=; maxAge=0; path=/'
    setOpen(false)
    toast.success('Signed out successfully')
    router.push('/')
  }

  const firstName = name.split(' ')[0] || name || 'U'
  const initial = (name[0] ?? 'U').toUpperCase()

  return (
    <div className="relative" ref={containerRef}>
      {/* ── Trigger button ── */}
      <button
        onClick={handleOpen}
        className="flex items-center gap-1.5 hover:bg-gray-50 rounded-xl px-2 py-1.5 transition-colors min-h-[44px]"
        aria-label="Account menu"
        aria-expanded={open}
      >
        {avatar ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={avatar}
            alt={name}
            className="w-8 h-8 rounded-full object-cover ring-2 ring-green-700 flex-shrink-0"
          />
        ) : (
          <div className="w-8 h-8 rounded-full bg-green-700 text-white flex items-center justify-center font-semibold text-sm flex-shrink-0">
            {initial}
          </div>
        )}
        {/* Name visible on desktop only */}
        <span className="hidden lg:block text-sm font-medium text-gray-700 max-w-[80px] truncate">
          {firstName}
        </span>
        <ChevronDown
          className={cn(
            'w-3.5 h-3.5 text-gray-500 transition-transform duration-200',
            open && 'rotate-180'
          )}
        />
      </button>

      {/* ── Dropdown ── */}
      {open && (
        <>
          {/* Backdrop — closes on outside click */}
          <div className="fixed inset-0 z-40" onClick={close} />

          <div
            className="absolute right-0 top-full mt-2 z-50 bg-white border border-gray-100 rounded-xl shadow-xl overflow-hidden"
            style={{ width: 240 }}
          >
            {/* ── Profile header ── */}
            <div className="px-4 pt-4 pb-3 bg-gray-50 border-b border-gray-100">
              <div className="flex items-center gap-3">
                {avatar ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    src={avatar}
                    alt={name}
                    className="w-10 h-10 rounded-full object-cover flex-shrink-0"
                  />
                ) : (
                  <div className="w-10 h-10 rounded-full bg-green-700 text-white flex items-center justify-center font-bold text-base flex-shrink-0">
                    {initial}
                  </div>
                )}
                <div className="min-w-0">
                  <p className="font-semibold text-sm text-gray-900 truncate">{name}</p>
                  {email && (
                    <p className="text-xs text-gray-500 truncate">{email}</p>
                  )}
                </div>
              </div>

              {/* View and edit profile */}
              <Link
                href="/dashboard/profile"
                onClick={close}
                className="mt-3 flex items-center justify-center w-full bg-green-700 hover:bg-green-800 text-white text-sm font-medium rounded-lg py-2 transition-colors"
              >
                View and edit profile
              </Link>
            </div>

            {/* ── Main nav ── */}
            <div className="py-1">
              <Link
                href="/dashboard/listings"
                onClick={close}
                className="flex items-center gap-3 px-4 py-3 hover:bg-gray-50 text-sm text-gray-700 transition-colors"
              >
                <ClipboardList className="w-5 h-5 text-gray-500 flex-shrink-0" />
                My Ads
              </Link>

              <Link
                href="/dashboard/saved"
                onClick={close}
                className="flex items-center gap-3 px-4 py-3 hover:bg-gray-50 text-sm text-gray-700 transition-colors"
              >
                <Heart className="w-5 h-5 text-gray-500 flex-shrink-0" />
                Saved
              </Link>

              <Link
                href="/dashboard/profile"
                onClick={close}
                className="flex items-center gap-3 px-4 py-3 hover:bg-gray-50 text-sm text-gray-700 transition-colors"
              >
                <Settings className="w-5 h-5 text-gray-500 flex-shrink-0" />
                Edit Profile
              </Link>
            </div>

            {/* ── My Services (providers only) ── */}
            {isProvider && (
              <>
                <div className="border-t border-gray-100" />
                <div className="py-1">
                  <Link
                    href="/dashboard/provider"
                    onClick={close}
                    className="flex items-center gap-3 px-4 py-3 hover:bg-gray-50 text-sm text-gray-700 transition-colors"
                  >
                    <Wrench className="w-5 h-5 text-gray-500 flex-shrink-0" />
                    My Services
                  </Link>
                </div>
              </>
            )}

            {/* ── Admin Panel (admins only) ── */}
            {isAdmin && (
              <>
                <div className="border-t border-gray-100" />
                <div className="py-1">
                  <Link
                    href="/admin"
                    onClick={close}
                    className="flex items-center gap-3 px-4 py-3 hover:bg-gray-50 text-sm text-gray-700 transition-colors"
                  >
                    <ShieldCheck className="w-5 h-5 text-gray-500 flex-shrink-0" />
                    Admin Panel
                  </Link>
                </div>
              </>
            )}

            {/* ── Sign Out ── */}
            <div className="border-t border-gray-100 py-1">
              <button
                onClick={signOut}
                className="flex items-center gap-3 px-4 py-3 hover:bg-red-50 text-sm text-red-500 transition-colors w-full text-left"
              >
                <LogOut className="w-5 h-5 text-red-500 flex-shrink-0" />
                Sign Out
              </button>
            </div>
          </div>
        </>
      )}
    </div>
  )
}
