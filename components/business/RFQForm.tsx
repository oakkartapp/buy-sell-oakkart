'use client'

import { useState } from 'react'
import { createClient } from '@/lib/supabase/client'

const UNITS = ['Pieces', 'Kg', 'Tonnes', 'Litres', 'Metres', 'Boxes', 'Rolls', 'Sets', 'Pairs', 'Units']

interface RFQFormProps {
  prefillProduct?: string
  prefillBusiness?: string
  city?: string
  compact?: boolean
}

export default function RFQForm({
  prefillProduct = '',
  prefillBusiness = '',
  city = 'Mumbai',
  compact = false,
}: RFQFormProps) {
  const [product, setProduct] = useState(prefillProduct)
  const [quantity, setQuantity] = useState('')
  const [unit, setUnit] = useState('Pieces')
  const [budget, setBudget] = useState('')
  const [description, setDescription] = useState('')
  const [phone, setPhone] = useState('')
  const [submitting, setSubmitting] = useState(false)
  const [submitted, setSubmitted] = useState(false)

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!product.trim() || !phone.trim()) return
    setSubmitting(true)
    try {
      const supabase = createClient()
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      await (supabase as any).from('leads').insert({
        requirement_title: product,
        requirement_description: [
          quantity ? `Quantity: ${quantity} ${unit}` : null,
          budget ? `Budget: ₹${budget}` : null,
          description || null,
          prefillBusiness ? `Enquiry for: ${prefillBusiness}` : null,
        ]
          .filter(Boolean)
          .join('\n') || null,
        buyer_whatsapp: phone,
        city,
        lead_type: 'business',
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

  if (submitted) {
    return (
      <div className={compact ? 'text-center py-4' : 'bg-teal-50 border border-teal-200 rounded-2xl p-5 text-center'}>
        <p className="text-2xl mb-2">✅</p>
        <p className="font-semibold text-gray-900 text-sm">Requirement submitted!</p>
        <p className="text-xs text-gray-600 mt-1">
          We&apos;ll connect you with verified suppliers in {city} shortly.
        </p>
      </div>
    )
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-3">
      <input
        type="text"
        required
        value={product}
        onChange={(e) => setProduct(e.target.value)}
        placeholder="Product / Service name *"
        className="w-full border border-gray-300 rounded-xl px-3 py-2.5 text-sm focus:outline-none focus:border-teal-500 focus:ring-2 focus:ring-teal-500/10"
      />

      {!compact && (
        <div className="flex gap-2">
          <input
            type="number"
            value={quantity}
            onChange={(e) => setQuantity(e.target.value)}
            placeholder="Quantity"
            className="flex-1 border border-gray-300 rounded-xl px-3 py-2.5 text-sm focus:outline-none focus:border-teal-500"
          />
          <select
            value={unit}
            onChange={(e) => setUnit(e.target.value)}
            className="w-28 border border-gray-300 rounded-xl px-3 py-2.5 text-sm focus:outline-none focus:border-teal-500 bg-white"
          >
            {UNITS.map((u) => (
              <option key={u} value={u}>{u}</option>
            ))}
          </select>
        </div>
      )}

      {!compact && (
        <input
          type="text"
          value={budget}
          onChange={(e) => setBudget(e.target.value)}
          placeholder="Budget range (optional)"
          className="w-full border border-gray-300 rounded-xl px-3 py-2.5 text-sm focus:outline-none focus:border-teal-500"
        />
      )}

      {!compact && (
        <textarea
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          placeholder="Describe your requirement..."
          rows={3}
          className="w-full border border-gray-300 rounded-xl px-3 py-2.5 text-sm resize-none focus:outline-none focus:border-teal-500 focus:ring-2 focus:ring-teal-500/10"
        />
      )}

      <input
        type="tel"
        required
        value={phone}
        onChange={(e) => setPhone(e.target.value)}
        placeholder="WhatsApp number *"
        className="w-full border border-gray-300 rounded-xl px-3 py-2.5 text-sm focus:outline-none focus:border-teal-500 focus:ring-2 focus:ring-teal-500/10"
      />

      <button
        type="submit"
        disabled={submitting || !product.trim() || !phone.trim()}
        className="w-full bg-teal-600 hover:bg-teal-700 disabled:opacity-60 text-white font-semibold text-sm py-2.5 rounded-xl transition-colors"
      >
        {submitting ? 'Submitting…' : 'Submit Requirement →'}
      </button>
    </form>
  )
}
