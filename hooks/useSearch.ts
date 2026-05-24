'use client'

import { useState, useCallback, useMemo } from 'react'
import { createClient } from '@/lib/supabase/client'
import type { Listing } from '@/lib/types'

export function useSearch() {
  const [results, setResults] = useState<Listing[]>([])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const supabase = useMemo(() => createClient(), [])

  const search = useCallback(
    async (query: string, city?: string) => {
      if (!query.trim()) {
        setResults([])
        setError(null)
        return
      }

      setLoading(true)
      setError(null)
      try {
        let q = supabase
          .from('listings')
          .select('id, title, slug, price, is_negotiable, is_free, photos, city, area, condition, is_featured, views_count, created_at')
          .eq('status', 'active')
          .ilike('title', `%${query}%`)

        if (city) q = q.eq('city', city)

        const { data, error: queryError } = await q.limit(10)
        if (queryError) throw queryError
        setResults(data ?? [])
      } catch (err) {
        setError('Search failed. Please try again.')
        console.error('Search error:', err)
        setResults([])
      } finally {
        setLoading(false)
      }
    },
    [supabase]
  )

  return { results, loading, error, search }
}
