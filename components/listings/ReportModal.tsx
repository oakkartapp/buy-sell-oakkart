'use client'

import { useState } from 'react'
import { Flag, CheckCircle } from 'lucide-react'
import Modal from '@/components/ui/Modal'
import { submitReport } from '@/app/actions/reports'

const REPORT_REASONS = [
  { value: 'spam', label: '📋 Spam or duplicate listing' },
  { value: 'wrong_category', label: '📁 Wrong category' },
  { value: 'misleading_photos', label: "📷 Photos don't match the item" },
  { value: 'suspicious_price', label: '💰 Price seems too good to be true' },
  { value: 'advance_payment', label: '⚠️ Seller asking for advance payment' },
  { value: 'fake_item', label: '❌ Item is fake or counterfeit' },
  { value: 'already_sold', label: '✓ Item is already sold' },
  { value: 'scam', label: '🚨 I believe this is a scam' },
  { value: 'inappropriate', label: '🚫 Inappropriate content' },
  { value: 'other', label: '💬 Other (please describe)' },
]

const NEEDS_EVIDENCE = ['scam', 'advance_payment', 'fake_item', 'other']

const SAFETY_TIPS = [
  "Never pay advance to someone you haven't met",
  'Inspect item fully before any payment',
  'Meet in a safe public place like a mall',
  'Bring someone for high-value purchases',
]

export default function ReportModal({ listingId }: { listingId: string }) {
  const [open, setOpen] = useState(false)
  const [selectedReason, setSelectedReason] = useState('')
  const [evidenceText, setEvidenceText] = useState('')
  const [submitting, setSubmitting] = useState(false)
  const [submitted, setSubmitted] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const handleSubmit = async () => {
    if (!selectedReason) return
    if (selectedReason === 'other' && !evidenceText.trim()) {
      setError('Please describe the issue')
      return
    }

    setSubmitting(true)
    setError(null)

    const result = await submitReport(
      listingId,
      selectedReason,
      evidenceText || null
    )

    setSubmitting(false)
    if (!result.success) {
      setError('Failed to submit report. Please try again.')
      return
    }
    setSubmitted(true)
  }

  const handleOpen = () => {
    setOpen(true)
    setSubmitted(false)
    setSelectedReason('')
    setEvidenceText('')
    setError(null)
  }

  return (
    <>
      <button
        onClick={handleOpen}
        className="text-xs text-gray-400 hover:text-red-500 flex items-center gap-1 transition-colors"
      >
        <Flag className="w-3.5 h-3.5" />
        Report this listing
      </button>

      <Modal open={open} onClose={() => setOpen(false)} title="Report Listing" size="sm">
        {submitted ? (
          <div>
            <div className="text-center py-4 mb-5">
              <CheckCircle className="w-10 h-10 text-primary mx-auto mb-3" />
              <h3 className="font-semibold text-gray-900 mb-1">Report Submitted</h3>
              <p className="text-sm text-gray-600">
                Our team will review this listing within 24 hours. Thank you for keeping Oakkart
                safe.
              </p>
            </div>

            <div className="bg-amber-50 border border-amber-200 rounded-xl p-4">
              <p className="font-semibold text-sm text-amber-900 mb-2">🛡️ Stay Safe</p>
              <ul className="space-y-1.5">
                {SAFETY_TIPS.map((tip) => (
                  <li key={tip} className="flex gap-2 text-xs text-amber-800">
                    <span className="shrink-0">•</span>
                    {tip}
                  </li>
                ))}
              </ul>
            </div>

            <button
              onClick={() => setOpen(false)}
              className="w-full mt-4 bg-gray-100 hover:bg-gray-200 text-gray-700 font-semibold py-2.5 rounded-xl transition-colors"
            >
              Close
            </button>
          </div>
        ) : (
          <div className="space-y-3">
            <p className="text-sm text-gray-600">Why are you reporting this listing?</p>

            {REPORT_REASONS.map((r) => (
              <label key={r.value} className="flex items-center gap-3 cursor-pointer">
                <input
                  type="radio"
                  name="reason"
                  value={r.value}
                  checked={selectedReason === r.value}
                  onChange={() => {
                    setSelectedReason(r.value)
                    setError(null)
                  }}
                  className="accent-primary"
                />
                <span className="text-sm text-gray-700">{r.label}</span>
              </label>
            ))}

            {NEEDS_EVIDENCE.includes(selectedReason) && (
              <div className="mt-3">
                <label className="block text-sm font-medium text-gray-700 mb-1.5">
                  {selectedReason === 'other'
                    ? 'Please describe *'
                    : 'What happened? (optional but helpful)'}
                </label>
                <textarea
                  value={evidenceText}
                  onChange={(e) => setEvidenceText(e.target.value)}
                  rows={3}
                  placeholder={
                    selectedReason === 'scam'
                      ? 'e.g. Seller asked me to pay advance...'
                      : selectedReason === 'other'
                        ? 'Describe the issue...'
                        : 'Describe what you noticed...'
                  }
                  className="w-full border border-gray-300 rounded-xl px-3 py-2.5 text-sm resize-none focus:outline-none focus:border-primary focus:ring-2 focus:ring-primary/10"
                />
              </div>
            )}

            {error && <p className="text-xs text-red-500">{error}</p>}

            <button
              onClick={handleSubmit}
              disabled={!selectedReason || submitting}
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
