'use client'

import { useTransition } from 'react'
import { useRouter } from 'next/navigation'
import toast from 'react-hot-toast'
import { renewListing } from '@/app/actions/listings'

interface RenewAllButtonProps {
  listingIds: string[]
}

export default function RenewAllButton({ listingIds }: RenewAllButtonProps) {
  const router = useRouter()
  const [isPending, startTransition] = useTransition()

  const handleRenewAll = () => {
    startTransition(async () => {
      try {
        await Promise.all(listingIds.map((id) => renewListing(id)))
        toast.success(
          `${listingIds.length} listing${listingIds.length > 1 ? 's' : ''} submitted for renewal.`
        )
        router.refresh()
      } catch {
        toast.error('Failed to renew some listings.')
      }
    })
  }

  return (
    <button
      onClick={handleRenewAll}
      disabled={isPending}
      className="text-sm text-amber-700 font-semibold hover:underline whitespace-nowrap disabled:opacity-50"
    >
      {isPending ? 'Renewing...' : 'Renew All'}
    </button>
  )
}
