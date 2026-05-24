'use client'

import { useState } from 'react'
import { createClient } from '@/lib/supabase/client'

export default function InlineLeadForm() {
  const [requirement, setRequirement] = useState('')
  const [phone, setPhone] = useState('')
  const [submitting, setSubmitting] = useState(false)
  const [submitted, setSubmitted] = useState(false)

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!requirement.trim() || !phone.trim()) return
    setSubmitting(true)
    try {
      const supabase = createClient()
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      await (supabase as any).from('leads').insert({
        requirement_title: requirement,
        buyer_whatsapp: phone,
        lead_type: 'market',
        urgency: 'flexible',
        status: 'open',
      })
      setSubmitted(true)
      setRequirement('')
      setPhone('')
    } catch {
      // silent fail — don't disrupt browsing
    } finally {
      setSubmitting(false)
    }
  }

  if (submitted) {
    return (
      <div className="bg-gradient-to-r from-primary/5 to-accent/5 border border-primary/20 rounded-2xl p-5 my-2 text-center">
        <p className="font-semibold text-gray-900 text-sm">
          ✅ Requirement sent!
        </p>
        <p className="text-xs text-gray-600 mt-1">
          Verified sellers will contact you on WhatsApp within 24 hours.
        </p>
      </div>
    )
  }

  return (
    <div className="bg-gradient-to-r from-primary/5 to-accent/5 border border-primary/20 rounded-2xl p-5 my-2">
      <form onSubmit={handleSubmit}>
        <div className="flex flex-col md:flex-row items-start md:items-center gap-4">
          <div className="flex-1">
            <h3 className="font-semibold text-gray-900 text-sm">
              💬 Can&apos;t find what you&apos;re looking for?
            </h3>
            <p className="text-xs text-gray-600 mt-0.5">
              Tell us what you need — verified sellers will respond directly on WhatsApp
            </p>
          </div>

          <div className="flex gap-2 w-full md:w-auto flex-wrap">
            <input
              type="text"
              value={requirement}
              onChange={(e) => setRequirement(e.target.value)}
              placeholder="What are you looking for?"
              className="flex-1 md:w-64 border border-gray-300 rounded-xl px-3 py-2.5 text-sm font-body focus:outline-none focus:border-primary focus:ring-2 focus:ring-primary/10"
            />
            <input
              type="tel"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              placeholder="+91 WhatsApp"
              className="w-36 border border-gray-300 rounded-xl px-3 py-2.5 text-sm font-body focus:outline-none focus:border-primary"
            />
            <button
              type="submit"
              disabled={submitting}
              className="bg-primary hover:bg-primary/90 disabled:opacity-60 text-white font-semibold text-sm px-4 py-2.5 rounded-xl transition-colors whitespace-nowrap"
            >
              {submitting ? 'Sending…' : 'Send →'}
            </button>
          </div>
        </div>
      </form>
    </div>
  )
}
