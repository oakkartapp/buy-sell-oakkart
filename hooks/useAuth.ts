'use client'

import { useEffect, useMemo, useState } from 'react'
import { createClient } from '@/lib/supabase/client'
import type { User as SupabaseUser } from '@supabase/supabase-js'

interface UserProfile {
  id: string
  name: string | null
  city: string | null
  user_type: string | null
  phone: string | null
}

interface UseAuthReturn {
  user: SupabaseUser | null
  profile: UserProfile | null
  isLoggedIn: boolean
  isSeller: boolean
  isBusiness: boolean
  isAdmin: boolean
  loading: boolean
  signOut: () => Promise<void>
}

export function useAuth(): UseAuthReturn {
  const [user, setUser] = useState<SupabaseUser | null>(null)
  const [profile, setProfile] = useState<UserProfile | null>(null)
  const [loading, setLoading] = useState(true)
  const supabase = useMemo(() => createClient(), [])

  const fetchProfile = async (userId: string) => {
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const { data } = await (supabase as any)
      .from('users')
      .select('id, name, city, user_type, phone')
      .eq('id', userId)
      .maybeSingle()
    setProfile((data as UserProfile) ?? null)
  }

  useEffect(() => {
    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange(async (_event, session) => {
      const authUser = session?.user ?? null
      setUser(authUser)
      if (authUser) {
        await fetchProfile(authUser.id)
      } else {
        setProfile(null)
      }
      setLoading(false)
    })

    return () => subscription.unsubscribe()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [supabase.auth])

  const signOut = async () => {
    await supabase.auth.signOut()
  }

  return {
    user,
    profile,
    isLoggedIn: !!user,
    isSeller: profile?.user_type === 'seller',
    isBusiness: profile?.user_type === 'business',
    isAdmin: profile?.user_type === 'admin',
    loading,
    signOut,
  }
}
