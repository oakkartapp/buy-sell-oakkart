'use client'

import { useEffect, useState } from 'react'
import { createClient } from '@/lib/supabase/client'
import type { Listing } from '@/lib/types'
import type { ListingFilters } from '@/lib/types'

export function useListings(filters: ListingFilters = {}) {
  const [listings, setListings] = useState<Listing[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<Error | null>(null)
  const supabase = createClient()

  useEffect(() => {
    const fetchListings = async () => {
      setLoading(true)
      try {
        let query = supabase
          .from('listings')
          .select('*')
          .eq('status', 'active')

        if (filters.city) query = query.eq('city', filters.city)
        if (filters.category) query = query.eq('category', filters.category)
        if (filters.subcategory) query = query.eq('subcategory', filters.subcategory)
        if (filters.condition) query = query.eq('condition', filters.condition)
        if (filters.minPrice) query = query.gte('price', filters.minPrice)
        if (filters.maxPrice) query = query.lte('price', filters.maxPrice)

        const orderMap = {
          newest: { column: 'created_at' as const, ascending: false },
          price_asc: { column: 'price' as const, ascending: true },
          price_desc: { column: 'price' as const, ascending: false },
          featured: { column: 'is_featured' as const, ascending: false },
        }

        const order = orderMap[filters.sortBy ?? 'newest']
        query = query.order(order.column, { ascending: order.ascending })

        const { data, error: err } = await query.limit(20)
        if (err) throw err
        setListings(data ?? [])
      } catch (err) {
        setError(err instanceof Error ? err : new Error('Unknown error'))
      } finally {
        setLoading(false)
      }
    }

    fetchListings()
  }, [
    filters.city,
    filters.category,
    filters.subcategory,
    filters.sortBy,
    filters.condition,
    filters.minPrice,
    filters.maxPrice,
    supabase,
  ])

  return { listings, loading, error }
}
