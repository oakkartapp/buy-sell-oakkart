'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import toast from 'react-hot-toast'
import { MessageCircle, CheckCircle } from 'lucide-react'
import { cn } from '@/lib/utils/cn'
import { postRequirement } from '@/app/actions/requirements'
import { CITIES } from '@/lib/constants/cities'
import { ALL_CATEGORIES } from '@/lib/constants/categories'

const CATEGORY_OPTIONS = ALL_CATEGORIES.map((c) => ({ value: c.slug, label: c.name }))

export default function PostRequirementForm() {
  const router = useRouter()
  const [submitted, setSubmitted] = useState(false)
  const [loading, setLoading] = useState(false)

  const [title, setTitle] = useState('')
  const [description, setDescription] = useState('')
  const [category, setCategory] = useState('')
  const [city, setCity] = useState('')
  const [budgetMin, setBudgetMin] = useState('')
  const [budgetMax, setBudgetMax] = useState('')
  const [whatsapp, setWhatsapp] = useState('')

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!title.trim() || !category || !city || !whatsapp.trim()) {
      toast.error('Please fill in all required fields.')
      return
    }
    if (!/^\d{10}$/.test(whatsapp.trim())) {
      toast.error('Enter a valid 10-digit WhatsApp number.')
      return
    }

    setLoading(true)
    try {
      await postRequirement({
        requirement_title: title,
        requirement_description: description || undefined,
        category,
        city,
        budget_min: budgetMin ? parseInt(budgetMin) : undefined,
        budget_max: budgetMax ? parseInt(budgetMax) : undefined,
        buyer_whatsapp: whatsapp,
      })
      setSubmitted(true)
    } catch {
      toast.error('Something went wrong. Please try again.')
    } finally {
      setLoading(false)
    }
  }

  if (submitted) {
    return (
      <div className="text-center py-16">
        <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-5">
          <CheckCircle className="w-8 h-8 text-green-600" />
        </div>
        <h2 className="font-display font-bold text-2xl text-gray-900 mb-2">
          Requirement Posted!
        </h2>
        <p className="text-gray-500 mb-1">
          Sellers matching your requirement will contact you on WhatsApp.
        </p>
        <p className="text-sm text-gray-400 mb-8">
          Usually within a few hours during business hours.
        </p>
        <button
          onClick={() => router.push('/')}
          className="bg-primary hover:bg-primary/90 text-white font-semibold px-6 py-3 rounded-xl transition-colors"
        >
          Back to Home
        </button>
      </div>
    )
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-6 max-w-xl mx-auto">
      {/* What do you need */}
      <div>
        <label className="block text-sm font-semibold text-gray-800 mb-1.5">
          What do you need?<span className="text-red-500 ml-0.5">*</span>
        </label>
        <textarea
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          placeholder="e.g. Used sofa in good condition, AC repair for 1.5 ton split AC..."
          rows={3}
          required
          maxLength={500}
          className="w-full border border-gray-200 rounded-xl px-4 py-3 text-sm text-gray-900 placeholder:text-gray-400 focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary resize-none transition-colors"
        />
      </div>

      {/* More details (optional) */}
      <div>
        <label className="block text-sm font-semibold text-gray-800 mb-1.5">
          More details{' '}
          <span className="text-gray-400 font-normal">(optional)</span>
        </label>
        <textarea
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          placeholder="Any specific requirements, brand preferences, urgency..."
          rows={2}
          maxLength={2000}
          className="w-full border border-gray-200 rounded-xl px-4 py-3 text-sm text-gray-900 placeholder:text-gray-400 focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary resize-none transition-colors"
        />
      </div>

      {/* Category */}
      <div>
        <label className="block text-sm font-semibold text-gray-800 mb-1.5">
          Category<span className="text-red-500 ml-0.5">*</span>
        </label>
        <select
          value={category}
          onChange={(e) => setCategory(e.target.value)}
          required
          className="w-full border border-gray-200 rounded-xl px-4 py-3 text-sm text-gray-900 focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary bg-white transition-colors"
        >
          <option value="">Select a category</option>
          {CATEGORY_OPTIONS.map((opt) => (
            <option key={opt.value} value={opt.value}>
              {opt.label}
            </option>
          ))}
        </select>
      </div>

      {/* City */}
      <div>
        <label className="block text-sm font-semibold text-gray-800 mb-2">
          City<span className="text-red-500 ml-0.5">*</span>
        </label>
        <div className="flex flex-wrap gap-2">
          {CITIES.map((c) => (
            <button
              key={c.slug}
              type="button"
              onClick={() => setCity(c.name)}
              className={cn(
                'px-4 py-2 rounded-full border text-sm font-medium transition-all',
                city === c.name
                  ? 'bg-primary text-white border-primary'
                  : 'border-gray-200 text-gray-600 hover:border-primary hover:text-primary'
              )}
            >
              {c.name}
            </button>
          ))}
        </div>
      </div>

      {/* Budget (optional) */}
      <div>
        <label className="block text-sm font-semibold text-gray-800 mb-1.5">
          Budget range{' '}
          <span className="text-gray-400 font-normal">(optional)</span>
        </label>
        <div className="flex items-center gap-3">
          <div className="relative flex-1">
            <span className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 text-sm">₹</span>
            <input
              type="number"
              value={budgetMin}
              onChange={(e) => setBudgetMin(e.target.value)}
              placeholder="Min"
              min={0}
              className="w-full pl-7 pr-3 py-3 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary transition-colors"
            />
          </div>
          <span className="text-gray-400 text-sm shrink-0">to</span>
          <div className="relative flex-1">
            <span className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 text-sm">₹</span>
            <input
              type="number"
              value={budgetMax}
              onChange={(e) => setBudgetMax(e.target.value)}
              placeholder="Max"
              min={0}
              className="w-full pl-7 pr-3 py-3 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary transition-colors"
            />
          </div>
        </div>
      </div>

      {/* WhatsApp */}
      <div>
        <label className="block text-sm font-semibold text-gray-800 mb-1.5">
          Your WhatsApp number<span className="text-red-500 ml-0.5">*</span>
        </label>
        <div className="flex items-center border border-gray-200 rounded-xl overflow-hidden focus-within:ring-2 focus-within:ring-primary/20 focus-within:border-primary transition-all">
          <span className="px-3 py-3 bg-gray-50 border-r border-gray-200 text-sm text-gray-600 font-medium shrink-0">
            +91
          </span>
          <input
            type="tel"
            value={whatsapp}
            onChange={(e) => setWhatsapp(e.target.value.replace(/\D/g, '').slice(0, 10))}
            placeholder="10-digit mobile number"
            inputMode="numeric"
            required
            className="flex-1 px-3 py-3 text-sm text-gray-900 placeholder:text-gray-400 focus:outline-none bg-transparent"
          />
        </div>
        <p className="text-xs text-gray-400 mt-1">
          Sellers will contact you on this number
        </p>
      </div>

      <button
        type="submit"
        disabled={loading}
        className="w-full bg-primary hover:bg-primary/90 disabled:opacity-60 text-white font-semibold py-3.5 rounded-xl flex items-center justify-center gap-2 transition-colors min-h-[52px]"
      >
        <MessageCircle className="w-4 h-4" />
        {loading ? 'Posting...' : 'Submit Requirement'}
      </button>

      <p className="text-center text-xs text-gray-400">
        Your contact info is only shared with verified sellers. No spam.
      </p>
    </form>
  )
}
