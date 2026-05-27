'use client'

import { useState } from 'react'
import { Star } from 'lucide-react'
import toast from 'react-hot-toast'
import { cn } from '@/lib/utils/cn'
import Modal from '@/components/ui/Modal'
import Spinner from '@/components/ui/Spinner'
import { submitReview } from '@/app/actions/reviews'

const RATING_LABELS: Record<number, string> = {
  1: 'Poor',
  2: 'Below Average',
  3: 'Average',
  4: 'Good',
  5: 'Excellent',
}

interface WriteReviewModalProps {
  sellerId: string
  sellerName: string
  open: boolean
  onClose: () => void
}

export default function WriteReviewModal({
  sellerId,
  sellerName,
  open,
  onClose,
}: WriteReviewModalProps) {
  const [rating, setRating] = useState(0)
  const [hovered, setHovered] = useState(0)
  const [comment, setComment] = useState('')
  const [loading, setLoading] = useState(false)

  const canSubmit = rating > 0 && comment.length >= 20 && !loading

  const handleSubmit = async () => {
    if (!canSubmit) return
    setLoading(true)
    const result = await submitReview({ targetId: sellerId, rating, comment })
    setLoading(false)
    if (!result.success) {
      toast.error(result.error ?? 'Failed to submit review')
      return
    }
    toast.success('Review submitted!')
    setRating(0)
    setComment('')
    onClose()
  }

  const displayRating = hovered || rating

  return (
    <Modal open={open} onClose={onClose} title={`Review ${sellerName}`} size="sm">
      <div className="space-y-5">
        {/* Star picker */}
        <div>
          <p className="text-sm font-medium text-gray-700 mb-2">Your rating</p>
          <div className="flex gap-2">
            {[1, 2, 3, 4, 5].map((star) => (
              <button
                key={star}
                type="button"
                onClick={() => setRating(star)}
                onMouseEnter={() => setHovered(star)}
                onMouseLeave={() => setHovered(0)}
                className="transition-transform hover:scale-110 focus:outline-none"
                aria-label={`${star} star`}
              >
                <Star
                  className={cn(
                    'w-8 h-8 transition-colors',
                    star <= displayRating
                      ? 'fill-amber-400 text-amber-400'
                      : 'text-gray-300'
                  )}
                />
              </button>
            ))}
          </div>
          {displayRating > 0 && (
            <p className="text-sm text-amber-600 font-medium mt-1">
              {RATING_LABELS[displayRating]}
            </p>
          )}
        </div>

        {/* Comment */}
        <div>
          <label className="text-sm font-medium text-gray-700 mb-1.5 block">
            Your experience
          </label>
          <textarea
            value={comment}
            onChange={(e) => setComment(e.target.value)}
            placeholder="Describe your experience with this seller..."
            rows={4}
            maxLength={500}
            className="w-full border border-gray-300 rounded-xl px-4 py-3 text-sm text-gray-900 placeholder:text-gray-400 focus:outline-none focus:border-primary focus:ring-2 focus:ring-primary/10 resize-none"
          />
          <p className={cn(
            'text-xs mt-1',
            comment.length < 20 ? 'text-gray-400' : 'text-gray-500'
          )}>
            {comment.length}/500{comment.length < 20 && ` — minimum 20 characters`}
          </p>
        </div>

        <button
          onClick={handleSubmit}
          disabled={!canSubmit}
          className="w-full bg-primary hover:bg-primary/90 disabled:opacity-50 disabled:cursor-not-allowed text-white font-semibold py-3 rounded-xl transition-colors flex items-center justify-center gap-2 min-h-[44px]"
        >
          {loading ? <><Spinner size="sm" /> Submitting...</> : 'Submit Review'}
        </button>
      </div>
    </Modal>
  )
}
