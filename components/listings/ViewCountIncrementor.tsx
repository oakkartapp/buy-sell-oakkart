'use client'

import { useEffect } from 'react'
import { createClient } from '@/lib/supabase/client'

export default function ViewCountIncrementor({ listingId }: { listingId: string }) {
  useEffect(() => {
    const supabase = createClient()
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    ;(supabase as any).rpc('increment_views', { listing_id: listingId })
  }, [listingId])

  return null
}
