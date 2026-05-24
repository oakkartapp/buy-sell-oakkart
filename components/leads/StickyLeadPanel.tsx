'use client'

import { useState } from 'react'
import Link from 'next/link'
import { createClient } from '@/lib/supabase/client'
import { MARKET_CATEGORIES } from '@/lib/constants/categories'

interface StickyLeadPanelProps {
  city?: string
  relatedCategories?: Array<{ name: string; slug: string }>
}

export default function StickyLeadPanel({ city = 'Mumbai', relatedCategories = [] }: StickyLeadPanelProps) {
  const [category, setCategory] = useState('')
  const [need, setNeed] = useState('')
  const [phone, setPhone] = useState('')
  const [submitting, setSubmitting] = useState(false)
  const [submitted, setSubmitted] = useState(false)

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!need.trim() || !phone.trim()) return
    setSubmitting(true)
    try {
      const supabase = createClient()
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      await (supabase as any).from('leads').insert({
        requirement_title: need,
        requirement_description: need,
        category: category || null,
        buyer_whatsapp: phone,
        city,
        lead_type: 'market',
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

  const defaultRelated = MARKET_CATEGORIES.slice(0, 8).map((c) => ({ name: c.name.split(' ')[0]!, slug: c.slug }))
  const display = relatedCategories.length ? relatedCategories : defaultRelated

  return (
    <div className="w-72 shrink-0 hidden xl:block">
      <div className="sticky top-20 space-y-4">
        {/* Lead capture card */}
        <div className="bg-white border border-gray-200 rounded-2xl p-5">
          {submitted ? (
            <div className="text-center py-4">
              <p className="text-2xl mb-2">✅</p>
              <p className="font-semibold text-gray-900 text-sm">Request sent!</p>
              <p className="text-xs text-gray-500 mt-1">
                Verified sellers in {city} will WhatsApp you soon.
              </p>
            </div>
          ) : (
            <>
              <h3 className="font-semibold text-gray-900 text-sm mb-1">
                Get Matched with Verified Sellers
              </h3>
              <p className="text-xs text-gray-500 mb-4">
                Tell us what you need and we&apos;ll find the right sellers in {city}
              </p>

              <form onSubmit={handleSubmit} className="space-y-3">
                <select
                  value={category}
                  onChange={(e) => setCategory(e.target.value)}
                  className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:border-primary"
                >
                  <option value="">Select Category</option>
                  {MARKET_CATEGORIES.map((cat) => (
                    <option key={cat.slug} value={cat.slug}>
                      {cat.name}
                    </option>
                  ))}
                </select>

                <textarea
                  value={need}
                  onChange={(e) => setNeed(e.target.value)}
                  placeholder="Describe what you need..."
                  rows={3}
                  className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm resize-none focus:outline-none focus:border-primary"
                />

                <input
                  type="tel"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="+91 WhatsApp number"
                  className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:border-primary"
                />

                <button
                  type="submit"
                  disabled={submitting}
                  className="w-full bg-primary hover:bg-primary/90 disabled:opacity-60 text-white font-semibold text-sm py-2.5 rounded-xl transition-colors"
                >
                  {submitting ? 'Sending…' : 'Find Sellers →'}
                </button>
              </form>
            </>
          )}
        </div>

        {/* People also browse */}
        <div className="bg-white border border-gray-200 rounded-2xl p-4">
          <h3 className="font-semibold text-gray-900 text-xs mb-3 uppercase tracking-wide">
            People Also Browse
          </h3>
          <div className="flex flex-wrap gap-2">
            {display.map((cat) => (
              <Link
                key={cat.slug}
                href={`/market/${cat.slug}`}
                className="text-xs bg-gray-100 hover:bg-gray-200 text-gray-700 px-2.5 py-1.5 rounded-full transition-colors"
              >
                {cat.name}
              </Link>
            ))}
          </div>
        </div>
      </div>
    </div>
  )
}
