'use client'

import { useState } from 'react'
import { PenLine } from 'lucide-react'
import { useAuth } from '@/hooks/useAuth'
import WriteReviewModal from '@/components/trust/WriteReviewModal'

interface WriteReviewButtonProps {
  sellerId: string
  sellerName: string
  hasReviewed: boolean
}

export default function WriteReviewButton({
  sellerId,
  sellerName,
  hasReviewed,
}: WriteReviewButtonProps) {
  const { isLoggedIn, user } = useAuth()
  const [open, setOpen] = useState(false)

  // Don't show if: not logged in, is the seller, or already reviewed
  if (!isLoggedIn || user?.id === sellerId || hasReviewed) return null

  return (
    <>
      <button
        onClick={() => setOpen(true)}
        className="flex items-center gap-2 border border-primary text-primary font-semibold text-sm px-4 py-2.5 rounded-xl hover:bg-primary/5 transition-colors min-h-[44px]"
      >
        <PenLine className="w-4 h-4" />
        Write a Review
      </button>

      <WriteReviewModal
        open={open}
        onClose={() => setOpen(false)}
        sellerId={sellerId}
        sellerName={sellerName}
      />
    </>
  )
}
