'use client'

import { useState, useTransition } from 'react'
import { useRouter } from 'next/navigation'
import { ShieldOff, MoreHorizontal } from 'lucide-react'
import toast from 'react-hot-toast'
import Modal from '@/components/ui/Modal'
import { banSeller } from '@/app/actions/admin'

interface UserActionsProps {
  userId: string
  userName: string
  isBanned: boolean
}

export default function UserActions({ userId, userName, isBanned }: UserActionsProps) {
  const router = useRouter()
  const [isPending, startTransition] = useTransition()
  const [showMenu, setShowMenu] = useState(false)
  const [banModal, setBanModal] = useState(false)
  const [banReason, setBanReason] = useState('')

  if (isBanned) return null

  const handleBan = () => {
    if (!banReason.trim()) {
      toast.error('Enter a ban reason.')
      return
    }
    startTransition(async () => {
      const result = await banSeller(userId, banReason)
      if (result.success) {
        toast.success(`${userName} has been banned.`)
        setBanModal(false)
        router.refresh()
      } else {
        toast.error(result.error ?? 'Failed to ban.')
      }
    })
  }

  return (
    <>
      <div className="relative">
        <button
          onClick={() => setShowMenu(!showMenu)}
          disabled={isPending}
          className="p-2 rounded-lg hover:bg-gray-100 text-gray-400 hover:text-gray-600 transition-colors disabled:opacity-50"
        >
          <MoreHorizontal className="w-4 h-4" />
        </button>

        {showMenu && (
          <>
            <div
              className="fixed inset-0 z-10"
              onClick={() => setShowMenu(false)}
            />
            <div className="absolute right-0 top-full mt-1 bg-white border border-gray-200 rounded-xl shadow-lg z-20 min-w-[140px] overflow-hidden">
              <button
                onClick={() => {
                  setShowMenu(false)
                  setBanModal(true)
                }}
                className="flex items-center gap-2 w-full px-4 py-2.5 text-sm text-red-600 hover:bg-red-50 transition-colors"
              >
                <ShieldOff className="w-4 h-4" />
                Ban User
              </button>
            </div>
          </>
        )}
      </div>

      <Modal open={banModal} onClose={() => setBanModal(false)} title={`Ban ${userName}?`} size="sm">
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
            className="flex-1 bg-red-600 hover:bg-red-700 disabled:opacity-50 text-white font-semibold py-2.5 rounded-xl transition-colors"
          >
            {isPending ? 'Banning…' : 'Ban User'}
          </button>
        </div>
      </Modal>
    </>
  )
}
