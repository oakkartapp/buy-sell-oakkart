'use client'

import { useState } from 'react'
import { Flag } from 'lucide-react'
import Modal from '@/components/ui/Modal'
import { createClient } from '@/lib/supabase/client'

const REASONS = [
  'Spam or duplicate',
  'Inappropriate content',
  'Wrong category',
  'Fraudulent listing',
  'Other',
]

export default function ReportModal({ listingId }: { listingId: string }) {
  const [open, setOpen] = useState(false)
  const [reason, setReason] = useState('')
  const [submitting, setSubmitting] = useState(false)
  const [done, setDone] = useState(false)

  const submit = async () => {
    if (!reason) return
    setSubmitting(true)
    try {
      const supabase = createClient()
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      await (supabase as any).from('reports').insert({
        listing_id: listingId,
        reason,
        status: 'pending',
      })
      setDone(true)
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <>
      <button
        onClick={() => setOpen(true)}
        className="text-xs text-gray-400 hover:text-red-500 flex items-center gap-1 transition-colors"
      >
        <Flag className="w-3.5 h-3.5" />
        Report this listing
      </button>

      <Modal open={open} onClose={() => setOpen(false)} title="Report Listing" size="sm">
        {done ? (
          <div className="text-center py-4">
            <p className="text-2xl mb-2">✅</p>
            <p className="font-semibold text-gray-900 text-sm">Report submitted</p>
            <p className="text-xs text-gray-500 mt-1">Our team will review it shortly.</p>
          </div>
        ) : (
          <div className="space-y-3">
            <p className="text-sm text-gray-600">Why are you reporting this listing?</p>
            {REASONS.map((r) => (
              <label key={r} className="flex items-center gap-3 cursor-pointer">
                <input
                  type="radio"
                  name="reason"
                  value={r}
                  checked={reason === r}
                  onChange={() => setReason(r)}
                  className="accent-primary"
                />
                <span className="text-sm text-gray-700">{r}</span>
              </label>
            ))}
            <button
              onClick={submit}
              disabled={!reason || submitting}
              className="w-full bg-red-500 hover:bg-red-600 disabled:opacity-50 text-white font-semibold text-sm py-2.5 rounded-xl transition-colors mt-2"
            >
              {submitting ? 'Submitting…' : 'Submit Report'}
            </button>
          </div>
        )}
      </Modal>
    </>
  )
}
