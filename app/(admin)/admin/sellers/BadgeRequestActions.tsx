'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import toast from 'react-hot-toast'
import { createClient } from '@/lib/supabase/client'

interface BadgeRequestActionsProps {
  reportId: string
  userId: string
}

export default function BadgeRequestActions({ reportId, userId }: BadgeRequestActionsProps) {
  const router = useRouter()
  const [loading, setLoading] = useState<'approve' | 'reject' | null>(null)

  const handle = async (action: 'approve' | 'reject') => {
    setLoading(action)
    try {
      const supabase = createClient()
      if (action === 'approve') {
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        const { error: userErr } = await (supabase as any)
          .from('users')
          .update({ is_community_member: true })
          .eq('id', userId)
        if (userErr) throw userErr
      }
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      const { error: reportErr } = await (supabase as any)
        .from('reports')
        .update({ status: action === 'approve' ? 'approved' : 'rejected' })
        .eq('id', reportId)
      if (reportErr) throw reportErr

      toast.success(action === 'approve' ? 'Badge approved!' : 'Request rejected')
      router.refresh()
    } catch {
      toast.error('Action failed. Try again.')
    } finally {
      setLoading(null)
    }
  }

  return (
    <div className="flex gap-2">
      <button
        onClick={() => handle('approve')}
        disabled={loading !== null}
        className="px-3 py-1.5 bg-green-600 hover:bg-green-700 disabled:opacity-50 text-white text-xs font-semibold rounded-lg transition-colors"
      >
        {loading === 'approve' ? '...' : 'Approve'}
      </button>
      <button
        onClick={() => handle('reject')}
        disabled={loading !== null}
        className="px-3 py-1.5 bg-red-100 hover:bg-red-200 disabled:opacity-50 text-red-700 text-xs font-semibold rounded-lg transition-colors"
      >
        {loading === 'reject' ? '...' : 'Reject'}
      </button>
    </div>
  )
}
