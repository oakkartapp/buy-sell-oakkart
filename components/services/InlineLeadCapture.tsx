'use client'

import { useState } from 'react'
import { createClient } from '@/lib/supabase/client'
import { CATEGORY_QUALIFICATIONS } from '@/lib/constants/services'

interface InlineLeadCaptureProps {
  category: string
  city?: string
}

export default function InlineLeadCapture({ category, city = 'Mumbai' }: InlineLeadCaptureProps) {
  const qual = CATEGORY_QUALIFICATIONS[category]
  const categoryLabel = category.replace(/-/g, ' ').replace(/\b\w/g, (c) => c.toUpperCase())

  const [qualification, setQualification] = useState('')
  const [name, setName] = useState('')
  const [phone, setPhone] = useState('')
  const [submitting, setSubmitting] = useState(false)
  const [submitted, setSubmitted] = useState(false)

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (phone.replace(/\D/g, '').length < 10) return
    setSubmitting(true)
    try {
      const supabase = createClient()
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      await (supabase as any).from('leads').insert({
        requirement_title: `${categoryLabel} service needed${qualification ? ` — ${qualification}` : ''}`,
        requirement_description: name ? `Name: ${name}` : null,
        category,
        buyer_whatsapp: phone,
        city,
        lead_type: 'service',
        urgency: 'flexible',
        status: 'open',
      })
      setSubmitted(true)
    } catch {
      // silent fail — never block browsing
    } finally {
      setSubmitting(false)
    }
  }

  if (submitted) {
    return (
      <div className="bg-indigo-50 border border-indigo-200 rounded-2xl p-5 my-2 text-center">
        <p className="text-2xl mb-1">✅</p>
        <p className="font-semibold text-gray-900 text-sm">Request sent!</p>
        <p className="text-xs text-gray-600 mt-1">
          Top {categoryLabel} providers in {city} will contact you on WhatsApp.
        </p>
      </div>
    )
  }

  return (
    <div className="bg-gradient-to-r from-indigo-50 to-purple-50 border border-indigo-200 rounded-2xl p-5 my-2">
      <h3 className="font-semibold text-gray-900 text-sm mb-0.5">
        Get quotes from top {categoryLabel} in {city}
      </h3>
      <p className="text-xs text-gray-600 mb-4">Free · No spam · Verified providers only</p>

      <form onSubmit={handleSubmit} className="space-y-3">
        {qual && (
          <div>
            <p className="text-xs font-medium text-gray-700 mb-1.5">{qual.question}</p>
            <div className="flex flex-wrap gap-2">
              {qual.options.map((opt) => (
                <button
                  key={opt}
                  type="button"
                  onClick={() => setQualification(opt)}
                  className={
                    qualification === opt
                      ? 'text-xs font-semibold px-3 py-1.5 rounded-full border-2 border-indigo-600 bg-indigo-600 text-white transition-colors'
                      : 'text-xs font-medium px-3 py-1.5 rounded-full border border-gray-300 text-gray-700 hover:border-indigo-400 transition-colors'
                  }
                >
                  {opt}
                </button>
              ))}
            </div>
          </div>
        )}

        <div className="flex gap-2 flex-col sm:flex-row">
          <input
            type="text"
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="Your name (optional)"
            className="flex-1 border border-gray-300 rounded-xl px-3 py-2.5 text-sm focus:outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/10"
          />
          <input
            type="tel"
            required
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
            placeholder="WhatsApp number *"
            className="flex-1 border border-gray-300 rounded-xl px-3 py-2.5 text-sm focus:outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/10"
          />
        </div>

        <button
          type="submit"
          disabled={submitting || phone.replace(/\D/g, '').length < 10}
          className="w-full bg-indigo-600 hover:bg-indigo-700 disabled:opacity-60 text-white font-semibold text-sm py-2.5 rounded-xl transition-colors"
        >
          {submitting ? 'Sending…' : 'Get Best Deal →'}
        </button>
      </form>
    </div>
  )
}
