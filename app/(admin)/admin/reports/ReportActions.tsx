'use client'

import { useState, useTransition } from 'react'
import { useRouter } from 'next/navigation'
import { CheckCircle, XCircle, ShieldOff } from 'lucide-react'
import toast from 'react-hot-toast'
import Modal from '@/components/ui/Modal'
import { cn } from '@/lib/utils/cn'
import { resolveReport, dismissReport, banSeller } from '@/app/actions/admin'

interface ReportActionsProps {
  reportId: string
  reportedUserId: string | null
  reportedUserName: string
}

export default function ReportActions({
  reportId,
  reportedUserId,
  reportedUserName,
}: ReportActionsProps) {
  const router = useRouter()
  const [isPending, startTransition] = useTransition()
  const [banModal, setBanModal] = useState(false)
  const [banReason, setBanReason] = useState('')

  const handleResolve = () => {
    startTransition(async () => {
      const result = await resolveReport(reportId)
      if (result.success) {
        toast.success('Report resolved.')
        router.refresh()
      } else {
        toast.error(result.error ?? 'Failed.')
      }
    })
  }

  const handleDismiss = () => {
    startTransition(async () => {
      const result = await dismissReport(reportId)
      if (result.success) {
        toast.success('Report dismissed.')
        router.refresh()
      } else {
        toast.error(result.error ?? 'Failed.')
      }
    })
  }

  const handleBan = () => {
    if (!banReason.trim()) {
      toast.error('Enter a ban reason.')
      return
    }
    if (!reportedUserId) {
      toast.error('No user to ban.')
      return
    }
    startTransition(async () => {
      const result = await banSeller(reportedUserId, banReason)
      if (result.success) {
        toast.success(`${reportedUserName} banned.`)
        setBanModal(false)
        router.refresh()
      } else {
        toast.error(result.error ?? 'Failed to ban.')
      }
    })
  }

  return (
    <>
      <div className="flex items-center gap-2 shrink-0">
        <button
          onClick={handleResolve}
          disabled={isPending}
          title="Mark resolved"
          className="p-2 rounded-lg bg-green-50 hover:bg-green-100 text-green-700 transition-colors disabled:opacity-50"
        >
          <CheckCircle className="w-4 h-4" />
        </button>
        <button
          onClick={handleDismiss}
          disabled={isPending}
          title="Dismiss"
          className="p-2 rounded-lg bg-gray-100 hover:bg-gray-200 text-gray-600 transition-colors disabled:opacity-50"
        >
          <XCircle className="w-4 h-4" />
        </button>
        {reportedUserId && (
          <button
            onClick={() => setBanModal(true)}
            disabled={isPending}
            title="Ban user"
            className="p-2 rounded-lg bg-red-50 hover:bg-red-100 text-red-600 transition-colors disabled:opacity-50"
          >
            <ShieldOff className="w-4 h-4" />
          </button>
        )}
      </div>

      <Modal
        open={banModal}
        onClose={() => setBanModal(false)}
        title={`Ban ${reportedUserName}?`}
        size="sm"
      >
        <p className="text-sm text-red-700 bg-red-50 border border-red-200 rounded-xl p-3 mb-4">
          This will ban the user and reject all their active/pending listings.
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
            className={cn(
              'flex-1 bg-red-600 hover:bg-red-700 text-white font-semibold py-2.5 rounded-xl transition-colors',
              isPending && 'opacity-50 cursor-not-allowed'
            )}
          >
            {isPending ? 'Banning…' : 'Ban User'}
          </button>
        </div>
      </Modal>
    </>
  )
}
