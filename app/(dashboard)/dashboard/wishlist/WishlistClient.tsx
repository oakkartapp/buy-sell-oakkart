'use client'

import { useState, useTransition } from 'react'
import { useRouter } from 'next/navigation'
import toast from 'react-hot-toast'
import { X } from 'lucide-react'
import { createClient } from '@/lib/supabase/client'
import ListingCard, { type ListingCardData } from '@/components/listings/ListingCard'

interface SavedItem {
  id: string
  created_at: string
  listings: (ListingCardData & { status: string }) | null
}

interface WishlistClientProps {
  saved: SavedItem[]
  userId: string
}

export default function WishlistClient({ saved, userId }: WishlistClientProps) {
  const router = useRouter()
  const supabase = createClient()
  const [removing, setRemoving] = useState<string | null>(null)
  const [, startTransition] = useTransition()

  const handleUnsave = (savedId: string) => {
    setRemoving(savedId)
    startTransition(async () => {
      try {
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        await (supabase as any).from('saved_listings').delete().eq('id', savedId).eq('user_id', userId)
        toast.success('Removed from saved')
        router.refresh()
      } catch {
        toast.error('Failed to remove.')
      } finally {
        setRemoving(null)
      }
    })
  }

  const active = saved.filter((s) => s.listings?.status === 'active')
  const unavailable = saved.filter((s) => s.listings && s.listings.status !== 'active')

  return (
    <div className="space-y-8">
      {/* Active listings */}
      {active.length > 0 && (
        <div>
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3 md:gap-4">
            {active.map((item) => {
              if (!item.listings) return null
              return (
                <div key={item.id} className="relative group">
                  <ListingCard listing={item.listings} />
                  <button
                    onClick={() => handleUnsave(item.id)}
                    disabled={removing === item.id}
                    className="absolute top-2 right-2 z-20 w-7 h-7 bg-white rounded-full shadow flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity disabled:opacity-50"
                    aria-label="Remove from saved"
                  >
                    <X className="w-3.5 h-3.5 text-gray-600" />
                  </button>
                </div>
              )
            })}
          </div>
        </div>
      )}

      {/* Unavailable listings */}
      {unavailable.length > 0 && (
        <div>
          <h2 className="text-sm font-semibold text-gray-500 uppercase tracking-wide mb-3">
            No longer available
          </h2>
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3 md:gap-4 opacity-50">
            {unavailable.map((item) => {
              if (!item.listings) return null
              return (
                <div key={item.id} className="relative group">
                  <ListingCard listing={item.listings} />
                  <button
                    onClick={() => handleUnsave(item.id)}
                    disabled={removing === item.id}
                    className="absolute top-2 right-2 z-20 w-7 h-7 bg-white rounded-full shadow flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity"
                    aria-label="Remove from saved"
                  >
                    <X className="w-3.5 h-3.5 text-gray-600" />
                  </button>
                </div>
              )
            })}
          </div>
        </div>
      )}
    </div>
  )
}
