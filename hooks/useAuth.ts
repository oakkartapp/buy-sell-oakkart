'use client'

import { useEffect, useState } from 'react'
import { createClient } from '@/lib/supabase/client'

interface AuthUser {
  id: string
  email?: string
}

interface UserProfile {
  id: string
  name: string | null
  city: string | null
  user_type: string | null
  phone: string | null
  avatar_url: string | null
  has_seller_profile: boolean
  has_provider_profile: boolean
  has_business_profile: boolean
}

interface UseAuthReturn {
  user: AuthUser | null
  profile: UserProfile | null
  isLoggedIn: boolean
  isSeller: boolean
  isBusiness: boolean
  isAdmin: boolean
  isProvider: boolean
  hasSellerProfile: boolean
  hasProviderProfile: boolean
  hasBusinessProfile: boolean
  loading: boolean
  signOut: () => Promise<void>
}

interface MeResponse {
  user: AuthUser | null
  profile: { name: string | null; avatar_url: string | null; user_type: string | null } | null
}

export function useAuth(): UseAuthReturn {
  const [user, setUser] = useState<AuthUser | null>(null)
  const [profile, setProfile] = useState<UserProfile | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    let mounted = true

    const fetchMe = () =>
      fetch('/api/auth/me', { cache: 'no-store' })
        .then((r) => r.json() as Promise<MeResponse>)
        .then(({ user: u, profile: p }) => {
          if (!mounted) return
          setUser(u)
          setProfile(
            u
              ? {
                  id: u.id,
                  name: p?.name ?? null,
                  city: null,
                  user_type: p?.user_type ?? null,
                  phone: null,
                  avatar_url: p?.avatar_url ?? null,
                  has_seller_profile: false,
                  has_provider_profile: false,
                  has_business_profile: false,
                }
              : null
          )
          setLoading(false)
        })
        .catch(() => {
          if (mounted) setLoading(false)
        })

    fetchMe()

    const supabase = createClient()
    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((event) => {
      if (!mounted) return
      if (
        event === 'SIGNED_IN' ||
        event === 'SIGNED_OUT' ||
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

  const signOut = async () => {
    const supabase = createClient()
    await supabase.auth.signOut()
  }

  return {
    user,
    profile,
    isLoggedIn: !!user,
    isSeller: profile?.user_type === 'seller',
    isBusiness: profile?.user_type === 'business',
    isAdmin: profile?.user_type === 'admin',
    isProvider: profile?.has_provider_profile ?? false,
    hasSellerProfile: profile?.has_seller_profile ?? false,
    hasProviderProfile: profile?.has_provider_profile ?? false,
    hasBusinessProfile: profile?.has_business_profile ?? false,
    loading,
    signOut,
  }
}
