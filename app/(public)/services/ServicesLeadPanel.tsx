'use client'

import { useState } from 'react'
import Link from 'next/link'
import { createClient } from '@/lib/supabase/client'
import { SERVICE_CATEGORIES } from '@/lib/constants/services'

export default function ServicesLeadPanel() {
  const [category, setCategory] = useState('')
  const [need, setNeed] = useState('')
  const [phone, setPhone] = useState('')
  const [submitting, setSubmitting] = useState(false)
  const [submitted, setSubmitted] = useState(false)

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!need.trim() || phone.replace(/\D/g, '').length < 10) return
    setSubmitting(true)
    try {
      const supabase = createClient()
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      await (supabase as any).from('leads').insert({
        requirement_title: need,
        category: category || null,
        buyer_whatsapp: phone,
        city: 'mumbai',
        lead_type: 'service',
        urgency: 'flexible',
        status: 'open',
      })
      setSubmitted(true)
    } catch {
      // silent fail
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <div className="w-72 shrink-0 hidden xl:block">
      <div className="sticky top-20 space-y-4">
        <div className="bg-white border border-gray-200 rounded-2xl p-5">
          {submitted ? (
            <div className="text-center py-4">
              <p className="text-2xl mb-2">✅</p>
              <p className="font-semibold text-gray-900 text-sm">Request sent!</p>
              <p className="text-xs text-gray-500 mt-1">
                Top verified providers will WhatsApp you shortly.
              </p>
            </div>
          ) : (
            <>
              <h3 className="font-semibold text-gray-900 text-sm mb-1">
                What service do you need?
              </h3>
              <p className="text-xs text-gray-500 mb-4">
                Tell us and we&apos;ll match you with top professionals
              </p>
              <form onSubmit={handleSubmit} className="space-y-3">
                <select
                  value={category}
                  onChange={(e) => setCategory(e.target.value)}
                  className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:border-indigo-500 bg-white"
                >
                  <option value="">Select service</option>
                  {SERVICE_CATEGORIES.map((cat) => (
                    <option key={cat.slug} value={cat.slug}>{cat.label}</option>
                  ))}
                </select>
                <textarea
                  value={need}
                  onChange={(e) => setNeed(e.target.value)}
                  placeholder="Describe your requirement..."
                  rows={3}
                  className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm resize-none focus:outline-none focus:border-indigo-500"
                />
                <input
                  type="tel"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="+91 WhatsApp number"
                  className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:border-indigo-500"
                />
                <button
                  type="submit"
                  disabled={submitting}
                  className="w-full bg-indigo-600 hover:bg-indigo-700 disabled:opacity-60 text-white font-semibold text-sm py-2.5 rounded-xl transition-colors"
                >
                  {submitting ? 'Sending…' : 'Get Best Deal →'}
                </button>
              </form>
            </>
          )}
        </div>

        <div className="bg-white border border-gray-200 rounded-2xl p-4">
          <h3 className="font-semibold text-gray-900 text-xs mb-3 uppercase tracking-wide">
            Popular Services
          </h3>
          <div className="flex flex-wrap gap-2">
            {SERVICE_CATEGORIES.slice(0, 8).map((cat) => (
              <Link
                key={cat.slug}
                href={`/services/${cat.slug}`}
                className="text-xs bg-gray-100 hover:bg-indigo-50 hover:text-indigo-700 text-gray-700 px-2.5 py-1.5 rounded-full transition-colors"
              >
                {cat.label}
              </Link>
            ))}
          </div>
        </div>
      </div>
    </div>
  )
}
