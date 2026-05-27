'use client'

import { useEffect, useState } from 'react'
import { createClient } from '@/lib/supabase/client'
import UserDropdown from './UserDropdown'
import LoginModal from '@/components/auth/LoginModal'

interface UserProfile {
  name: string | null
  avatar_url: string | null
  user_type: string | null
}

interface AuthUser {
  id: string
  email?: string
}

interface CacheEntry {
  user: AuthUser
  profile: UserProfile | null
}

interface DisplayHint {
  name: string
  avatar: string | null
}

// ─── localStorage helpers ──────────────────────────────────────────────────

const CACHE_KEY = 'oakkart_display'

function readCache(): CacheEntry | null {
  try {
    const raw = localStorage.getItem(CACHE_KEY)
    return raw ? (JSON.parse(raw) as CacheEntry) : null
  } catch {
    return null
  }
}

function writeCache(user: AuthUser, profile: UserProfile | null) {
  try {
    localStorage.setItem(CACHE_KEY, JSON.stringify({ user, profile }))
  } catch {}
}

function clearCache() {
  try {
    localStorage.removeItem(CACHE_KEY)
  } catch {}
}

// ─── oak_display cookie helpers ────────────────────────────────────────────

function readDisplayCookie(): DisplayHint | null {
  try {
    const match = document.cookie
      .split(';')
      .map((c) => c.trim())
      .find((c) => c.startsWith('oak_display='))
    if (!match) return null
    const raw = match.slice('oak_display='.length)
    const parsed = JSON.parse(decodeURIComponent(raw)) as {
      name?: string
      avatar?: string | null
    }
    if (!parsed?.name) return null
    return { name: parsed.name, avatar: parsed.avatar ?? null }
  } catch {
    return null
  }
}

function clearDisplayCookie() {
  try {
    document.cookie = 'oak_display=; maxAge=0; path=/'
  } catch {}
}

// ──────────────────────────────────────────────────────────────────────────

export default function AuthButton() {
  const [user, setUser] = useState<AuthUser | null>(null)
  const [profile, setProfile] = useState<UserProfile | null>(null)
  const [hint, setHint] = useState<DisplayHint | null>(null)
  const [loading, setLoading] = useState(true)
  const [loginOpen, setLoginOpen] = useState(false)

  useEffect(() => {
    let mounted = true

    // 1. localStorage — full cached data, instant interactive render
    const cached = readCache()
    if (cached?.user) {
      setUser(cached.user)
      setProfile(cached.profile)
      setLoading(false)
    } else {
      // 2. Cookie hint — display-only, shows avatar before API resolves
      const cookieHint = readDisplayCookie()
      if (cookieHint) {
        setHint(cookieHint)
        setLoading(false)
      }
    }

    const fetchMe = () =>
      fetch('/api/auth/me', { cache: 'no-store' })
        .then((r) => r.json())
        .then(
          ({
            user: u,
            profile: p,
          }: {
            user: AuthUser | null
            profile: UserProfile | null
          }) => {
            if (!mounted) return
            setHint(null) // real data supersedes cookie hint
            setUser(u)
            setProfile(p)
            if (u) writeCache(u, p)
            else clearCache()
            setLoading(false)
          }
        )
        .catch(() => {
          if (mounted) {
            setHint(null)
            setLoading(false)
          }
        })

    // Background fetch — validates cache and picks up profile changes
    fetchMe()

    // Subscribe for real-time events: OTP sign-in, sign-out
    const supabase = createClient()
    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((event) => {
      if (!mounted) return
      if (event === 'SIGNED_OUT') {
        setUser(null)
        setProfile(null)
        setHint(null)
        clearCache()
        clearDisplayCookie()
      } else if (
        event === 'SIGNED_IN' ||
        event === 'TOKEN_REFRESHED' ||
        event === 'USER_UPDATED'
      ) {
        fetchMe()
      }
    })

    return () => {
      mounted = false
      subscription.unsubscribe()
    }
  }, [])

  // Loading spinner — only shown when no cache and no cookie hint
  if (loading) {
    return <div className="w-8 h-8 rounded-full bg-gray-100 animate-pulse" />
  }

  // Cookie hint — avatar visible instantly while API resolves in background
  if (!user && hint) {
    const initial = hint.name[0]?.toUpperCase() ?? 'U'
    return (
      <div className="flex items-center gap-1.5 px-2 py-1.5 min-h-[44px]">
        {hint.avatar ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={hint.avatar}
            alt={hint.name}
            className="w-8 h-8 rounded-full object-cover ring-2 ring-green-700 flex-shrink-0"
          />
        ) : (
          <div className="w-8 h-8 rounded-full bg-green-700 text-white flex items-center justify-center font-semibold text-sm flex-shrink-0">
            {initial}
          </div>
        )}
      </div>
    )
  }

  if (!user) {
    return (
      <>
        <button
          onClick={() => setLoginOpen(true)}
          className="flex items-center gap-1.5 text-sm text-muted hover:text-dark transition-colors px-2 py-1.5 min-h-[44px]"
        >
          Login
        </button>
        <LoginModal isOpen={loginOpen} onClose={() => setLoginOpen(false)} />
      </>
    )
  }

  const name = profile?.name || user.email?.split('@')[0] || 'User'

  const avatar =
    typeof profile?.avatar_url === 'string' &&
    profile.avatar_url.startsWith('https://')
      ? profile.avatar_url
      : undefined

  return (
    <UserDropdown
      name={name}
      avatar={avatar}
      email={user.email}
      isAdmin={profile?.user_type === 'admin'}
      isProvider={false}
    />
  )
}
