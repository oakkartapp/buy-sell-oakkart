'use client'

import Link from 'next/link'
import { createClient } from '@/lib/supabase/client'
import { useState } from 'react'
import { SERVICE_CATEGORIES } from '@/lib/constants/services'

interface CategoryLeadPanelProps {
  category: string
  categoryLabel: string
  city: string
}

export default function CategoryLeadPanel({ category, categoryLabel, city }: CategoryLeadPanelProps) {
  const [phone, setPhone] = useState('')
  const [name, setName] = useState('')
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
        requirement_title: `${categoryLabel} needed in ${city}`,
        requirement_description: name ? `Name: ${name}` : null,
        category,
        buyer_whatsapp: phone,
        city: city.toLowerCase(),
        lead_type: 'service',
        urgency: 'flexible',
        status: 'open',
      })
      setSubmitted(true)
    } catch {
      // silent
    } finally {
      setSubmitting(false)
    }
  }

  const related = SERVICE_CATEGORIES.filter((c) => c.slug !== category).slice(0, 6)

  return (
    <div className="w-72 shrink-0 hidden xl:block">
      <div className="sticky top-20 space-y-4">
        <div className="bg-white border border-gray-200 rounded-2xl p-5">
          {submitted ? (
            <div className="text-center py-4">
              <p className="text-2xl mb-2">✅</p>
              <p className="font-semibold text-gray-900 text-sm">We got your request!</p>
              <p className="text-xs text-gray-500 mt-1">
                Top {categoryLabel} providers in {city} will contact you on WhatsApp.
              </p>
            </div>
          ) : (
            <>
              <h3 className="font-semibold text-gray-900 text-sm mb-0.5">
                Get the List of Top {categoryLabel} in {city}
              </h3>
              <p className="text-xs text-gray-500 mb-4">
                We&apos;ll send you contact details for free
              </p>
              <form onSubmit={handleSubmit} className="space-y-2.5">
                <input
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Your name (optional)"
                  className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:border-indigo-500"
                />
                <input
                  type="tel"
                  required
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="+91 WhatsApp *"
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
            People Also Search For
          </h3>
          <div className="flex flex-wrap gap-2">
            {related.map((cat) => (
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
