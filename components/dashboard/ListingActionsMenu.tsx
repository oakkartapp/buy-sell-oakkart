'use client'

import { useRef, useState, useTransition } from 'react'
import { useRouter } from 'next/navigation'
import { MoreVertical, Edit, CheckCircle, Zap, RotateCcw, Share2, Trash2 } from 'lucide-react'
import toast from 'react-hot-toast'
import { cn } from '@/lib/utils/cn'
import Modal from '@/components/ui/Modal'
import BoostModal from '@/components/payments/BoostModal'
import { markAsSold, archiveListing, renewListing } from '@/app/actions/listings'

export interface ListingActionData {
  id: string
  title: string
  slug: string
  status: string
}

interface ListingActionsMenuProps {
  listing: ListingActionData
  userName?: string
  userPhone?: string
}

export default function ListingActionsMenu({
  listing,
  userName = '',
  userPhone = '',
}: ListingActionsMenuProps) {
  const router = useRouter()
  const [open, setOpen] = useState(false)
  const [confirmModal, setConfirmModal] = useState<'sold' | 'delete' | null>(null)
  const [boostOpen, setBoostOpen] = useState(false)
  const [isPending, startTransition] = useTransition()
  const menuRef = useRef<HTMLDivElement>(null)

  const handleMarkSold = () => {
    setOpen(false)
    setConfirmModal('sold')
  }

  const handleDelete = () => {
    setOpen(false)
    setConfirmModal('delete')
  }

  const confirmMarkSold = () => {
    startTransition(async () => {
      try {
        await markAsSold(listing.id)
        toast.success('Listing marked as sold!')
        setConfirmModal(null)
        router.refresh()
      } catch {
        toast.error('Failed to update listing.')
      }
    })
  }

  const confirmDelete = () => {
    startTransition(async () => {
      try {
        await archiveListing(listing.id)
        toast.success('Listing deleted.')
        setConfirmModal(null)
        router.refresh()
      } catch {
        toast.error('Failed to delete listing.')
      }
    })
  }

  const handleRenew = () => {
    setOpen(false)
    startTransition(async () => {
      try {
        await renewListing(listing.id)
        toast.success('Listing renewed! Under review.')
        router.refresh()
      } catch {
        toast.error('Failed to renew listing.')
      }
    })
  }

  const handleBoost = () => {
    setOpen(false)
    setBoostOpen(true)
  }

  const handleShare = () => {
    setOpen(false)
    const url = `${window.location.origin}/listing/${listing.slug}`
    navigator.clipboard
      .writeText(url)
      .then(() => toast.success('Link copied to clipboard!'))
      .catch(() => toast.error('Failed to copy link.'))
  }

  return (
    <div className="relative" ref={menuRef}>
      <button
        onClick={() => setOpen((v) => !v)}
        className="p-2 rounded-xl hover:bg-gray-100 transition-colors min-h-[44px] min-w-[44px] flex items-center justify-center"
        aria-label="Listing actions"
      >
        <MoreVertical className="w-4 h-4 text-gray-500" />
      </button>

      {open && (
        <>
          <div className="fixed inset-0 z-30" onClick={() => setOpen(false)} />
          <div className="absolute right-0 top-10 z-40 bg-white rounded-2xl shadow-xl border border-gray-200 py-1.5 w-48">
            {(listing.status === 'active' || listing.status === 'pending') && (
              <button
                onClick={() => {
                  setOpen(false)
                  router.push(`/post?edit=${listing.id}`)
                }}
                className="flex items-center gap-3 w-full px-4 py-2.5 text-sm text-gray-700 hover:bg-gray-50 transition-colors"
              >
                <Edit className="w-4 h-4 text-gray-400" />
                Edit
              </button>
            )}

            {listing.status !== 'sold' && (
              <button
                onClick={handleMarkSold}
                className="flex items-center gap-3 w-full px-4 py-2.5 text-sm text-gray-700 hover:bg-gray-50 transition-colors"
              >
                <CheckCircle className="w-4 h-4 text-gray-400" />
                Mark as Sold
              </button>
            )}

            <button
              onClick={handleBoost}
              className="flex items-center gap-3 w-full px-4 py-2.5 text-sm text-gray-700 hover:bg-gray-50 transition-colors"
            >
              <Zap className="w-4 h-4 text-gray-400" />
              Boost (₹99)
            </button>

            {listing.status === 'expired' && (
              <button
                onClick={handleRenew}
                disabled={isPending}
                className={cn(
                  'flex items-center gap-3 w-full px-4 py-2.5 text-sm text-gray-700 hover:bg-gray-50 transition-colors',
                  isPending && 'opacity-50'
                )}
              >
                <RotateCcw className="w-4 h-4 text-gray-400" />
                Renew
              </button>
            )}

            <button
              onClick={handleShare}
              className="flex items-center gap-3 w-full px-4 py-2.5 text-sm text-gray-700 hover:bg-gray-50 transition-colors"
            >
              <Share2 className="w-4 h-4 text-gray-400" />
              Share
            </button>

            <hr className="my-1 border-gray-100" />

            <button
              onClick={handleDelete}
              className="flex items-center gap-3 w-full px-4 py-2.5 text-sm text-red-600 hover:bg-red-50 transition-colors"
            >
              <Trash2 className="w-4 h-4" />
              Archive
            </button>
          </div>
        </>
      )}

      {/* Confirm: Mark as Sold */}
      <Modal
        open={confirmModal === 'sold'}
        onClose={() => setConfirmModal(null)}
        title="Mark as Sold?"
        size="sm"
      >
        <p className="text-sm text-gray-600 mb-4">
          This will mark &ldquo;{listing.title}&rdquo; as sold and remove it from active listings.
        </p>
        <div className="flex gap-3">
          <button
            onClick={() => setConfirmModal(null)}
            className="flex-1 border border-gray-300 text-gray-700 font-semibold py-2.5 rounded-xl hover:bg-gray-50 transition-colors"
          >
            Cancel
          </button>
          <button
            onClick={confirmMarkSold}
            disabled={isPending}
            className="flex-1 bg-primary hover:bg-primary/90 disabled:opacity-50 text-white font-semibold py-2.5 rounded-xl transition-colors"
          >
            {isPending ? 'Updating...' : 'Mark Sold'}
          </button>
        </div>
      </Modal>

      {/* Confirm: Delete */}
      <Modal
        open={confirmModal === 'delete'}
        onClose={() => setConfirmModal(null)}
        title="Archive Listing?"
        size="sm"
      >
        <p className="text-sm text-gray-600 mb-4">
          This will move &ldquo;{listing.title}&rdquo; to Expired. You can renew it later from the
          Expired tab.
        </p>
        <div className="flex gap-3">
          <button
            onClick={() => setConfirmModal(null)}
            className="flex-1 border border-gray-300 text-gray-700 font-semibold py-2.5 rounded-xl hover:bg-gray-50 transition-colors"
          >
            Cancel
          </button>
          <button
            onClick={confirmDelete}
            disabled={isPending}
            className="flex-1 bg-red-500 hover:bg-red-600 disabled:opacity-50 text-white font-semibold py-2.5 rounded-xl transition-colors"
          >
            {isPending ? 'Archiving...' : 'Archive'}
          </button>
        </div>
      </Modal>

      {/* Boost Modal */}
      <BoostModal
        open={boostOpen}
        onClose={() => setBoostOpen(false)}
        listingId={listing.id}
        listingTitle={listing.title}
        userName={userName}
        userPhone={userPhone}
      />
    </div>
  )
}
