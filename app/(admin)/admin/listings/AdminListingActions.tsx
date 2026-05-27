'use client'

import { useState, useTransition } from 'react'
import { useRouter } from 'next/navigation'
import { CheckCircle, XCircle, ShieldOff } from 'lucide-react'
import toast from 'react-hot-toast'
import Modal from '@/components/ui/Modal'
import { cn } from '@/lib/utils/cn'
import { approveListing, rejectListing, banSeller, type RejectReason } from '@/app/actions/admin'

const REJECT_REASONS: { value: RejectReason; label: string }[] = [
  { value: 'spam_duplicate', label: 'Spam / Duplicate' },
  { value: 'wrong_category', label: 'Wrong category' },
  { value: 'inappropriate', label: 'Inappropriate content' },
  { value: 'incomplete', label: 'Incomplete listing' },
  { value: 'other', label: 'Other' },
]

interface AdminListingActionsProps {
  listingId: string
  sellerId: string
  sellerName: string
}

export default function AdminListingActions({
  listingId,
  sellerId,
  sellerName,
}: AdminListingActionsProps) {
  const router = useRouter()
  const [isPending, startTransition] = useTransition()
  const [rejectModal, setRejectModal] = useState(false)
  const [banModal, setBanModal] = useState(false)
  const [selectedReason, setSelectedReason] = useState<RejectReason>('other')
  const [banReason, setBanReason] = useState('')

  const handleApprove = () => {
    startTransition(async () => {
      const result = await approveListing(listingId)
      if (result.success) {
        toast.success('Listing approved and published.')
        router.refresh()
      } else {
        toast.error(result.error ?? 'Failed to approve.')
      }
    })
  }

  const handleReject = () => {
    startTransition(async () => {
      const result = await rejectListing(listingId, selectedReason)
      if (result.success) {
        toast.success('Listing rejected.')
        setRejectModal(false)
        router.refresh()
      } else {
        toast.error(result.error ?? 'Failed to reject.')
      }
    })
  }

  const handleBan = () => {
    if (!banReason.trim()) {
      toast.error('Please enter a ban reason.')
      return
    }
    startTransition(async () => {
      const result = await banSeller(sellerId, banReason)
      if (result.success) {
        toast.success(`${sellerName} has been banned.`)
        setBanModal(false)
        router.refresh()
      } else {
        toast.error(result.error ?? 'Failed to ban seller.')
      }
    })
  }

  return (
    <>
      <div className="flex items-center gap-2">
        <button
          onClick={handleApprove}
          disabled={isPending}
          title="Approve"
          className="p-2 rounded-lg bg-green-50 hover:bg-green-100 text-green-700 transition-colors disabled:opacity-50"
        >
          <CheckCircle className="w-4 h-4" />
        </button>
        <button
          onClick={() => setRejectModal(true)}
          disabled={isPending}
          title="Reject"
          className="p-2 rounded-lg bg-red-50 hover:bg-red-100 text-red-600 transition-colors disabled:opacity-50"
        >
          <XCircle className="w-4 h-4" />
        </button>
        <button
          onClick={() => setBanModal(true)}
          disabled={isPending}
          title="Ban seller"
          className="p-2 rounded-lg bg-gray-100 hover:bg-gray-200 text-gray-600 transition-colors disabled:opacity-50"
        >
          <ShieldOff className="w-4 h-4" />
        </button>
      </div>

      {/* Reject modal */}
      <Modal open={rejectModal} onClose={() => setRejectModal(false)} title="Reject Listing" size="sm">
        <p className="text-sm text-gray-600 mb-4">Select a reason for rejection:</p>
        <div className="space-y-2 mb-5">
          {REJECT_REASONS.map((r) => (
            <button
              key={r.value}
              onClick={() => setSelectedReason(r.value)}
              className={cn(
                'w-full text-left px-4 py-2.5 rounded-xl text-sm border-2 transition-all',
                selectedReason === r.value
                  ? 'border-red-500 bg-red-50 text-red-800 font-medium'
                  : 'border-gray-200 text-gray-700 hover:border-gray-300'
              )}
            >
              {r.label}
            </button>
          ))}
        </div>
        <div className="flex gap-3">
          <button
            onClick={() => setRejectModal(false)}
            className="flex-1 border border-gray-300 text-gray-700 font-semibold py-2.5 rounded-xl"
          >
            Cancel
          </button>
          <button
            onClick={handleReject}
            disabled={isPending}
            className="flex-1 bg-red-600 hover:bg-red-700 disabled:opacity-50 text-white font-semibold py-2.5 rounded-xl transition-colors"
          >
            {isPending ? 'Rejecting...' : 'Reject'}
          </button>
        </div>
      </Modal>

      {/* Ban modal */}
      <Modal open={banModal} onClose={() => setBanModal(false)} title={`Ban ${sellerName}?`} size="sm">
        <p className="text-sm text-red-700 bg-red-50 border border-red-200 rounded-xl p-3 mb-4">
          This will ban the seller and reject all their active/pending listings.
        </p>
        <textarea
          value={banReason}
          onChange={(e) => setBanReason(e.target.value)}
          rows={3}
          placeholder="Reason for ban (required)"
          className="w-full border border-gray-300 rounded-xl px-4 py-3 text-sm resize-none focus:outline-none focus:border-red-500 mb-4"
        />
        <div className="flex gap-3">
          <button
            onClick={() => setBanModal(false)}
            className="flex-1 border border-gray-300 text-gray-700 font-semibold py-2.5 rounded-xl"
          >
            Cancel
          </button>
          <button
            onClick={handleBan}
            disabled={isPending}
            className="flex-1 bg-red-600 hover:bg-red-700 disabled:opacity-50 text-white font-semibold py-2.5 rounded-xl transition-colors"
          >
            {isPending ? 'Banning...' : 'Ban Seller'}
          </button>
        </div>
      </Modal>
    </>
  )
}
