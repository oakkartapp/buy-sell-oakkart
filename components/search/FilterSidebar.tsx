'use client'

import { useState, useCallback } from 'react'
import { useRouter, useSearchParams } from 'next/navigation'
import { ChevronDown, X, SlidersHorizontal } from 'lucide-react'
import { cn } from '@/lib/utils/cn'
import { MARKET_CATEGORIES } from '@/lib/constants/categories'
import { CITIES } from '@/lib/constants/cities'

const CONDITION_OPTIONS = [
  { label: 'Any', value: '' },
  { label: 'New', value: 'new' },
  { label: 'Like New', value: 'like_new' },
  { label: 'Good', value: 'good' },
  { label: 'Fair', value: 'fair' },
]

const AGE_OPTIONS = [
  { label: 'Any', value: '' },
  { label: 'Today', value: 'today' },
  { label: 'This Week', value: 'week' },
  { label: 'This Month', value: 'month' },
]

const PRICE_PRESETS = [
  { label: 'Under ₹1K', min: 0, max: 1000 },
  { label: '₹1K–10K', min: 1000, max: 10000 },
  { label: '₹10K–50K', min: 10000, max: 50000 },
  { label: '₹50K+', min: 50000, max: 0 },
]

interface AccordionSectionProps {
  title: string
  defaultOpen?: boolean
  children: React.ReactNode
}

function AccordionSection({ title, defaultOpen = false, children }: AccordionSectionProps) {
  const [open, setOpen] = useState(defaultOpen)
  return (
    <div className="border-b border-gray-100">
      <button
        onClick={() => setOpen((p) => !p)}
        className="w-full flex items-center justify-between px-4 py-3 hover:bg-gray-50 transition-colors"
      >
        <span className="font-medium text-sm text-gray-800">{title}</span>
        <ChevronDown
          className={cn('w-4 h-4 text-gray-400 transition-transform duration-200', open && 'rotate-180')}
        />
      </button>
      {open && <div className="px-4 pb-4">{children}</div>}
    </div>
  )
}

interface FilterSidebarProps {
  className?: string
  onClose?: () => void
  resultCount?: number
}

export default function FilterSidebar({ className, onClose, resultCount }: FilterSidebarProps) {
  const router = useRouter()
  const searchParams = useSearchParams()

  const current = {
    city: searchParams.get('city') ?? '',
    category: searchParams.get('category') ?? '',
    subcategory: searchParams.get('subcategory') ?? '',
    condition: searchParams.get('condition') ?? '',
    minPrice: searchParams.get('min') ?? '',
    maxPrice: searchParams.get('max') ?? '',
    area: searchParams.get('area') ?? '',
    age: searchParams.get('age') ?? '',
    verified: searchParams.get('verified') === 'true',
    featured: searchParams.get('featured') === 'true',
  }

  const [localMin, setLocalMin] = useState(current.minPrice)
  const [localMax, setLocalMax] = useState(current.maxPrice)

  const update = useCallback(
    (updates: Record<string, string>) => {
      const params = new URLSearchParams(searchParams.toString())
      Object.entries(updates).forEach(([k, v]) => {
        if (v) params.set(k, v)
        else params.delete(k)
      })
      params.delete('page')
      router.push(`?${params.toString()}`, { scroll: false })
    },
    [router, searchParams]
  )

  const clearAll = () => {
    setLocalMin('')
    setLocalMax('')
    router.push('?', { scroll: false })
  }

  const applyPrice = () => {
    update({ min: localMin, max: localMax })
  }

  const selectedCategory = MARKET_CATEGORIES.find((c) => c.slug === current.category)
  const selectedCity = CITIES.find((c) => c.slug === current.city)

  const hasFilters =
    current.city || current.category || current.condition || current.minPrice || current.maxPrice || current.area

  const inner = (
    <div className={cn('flex flex-col h-full', className)}>
      {/* Header */}
      <div className="flex items-center justify-between px-4 py-3 border-b border-gray-200 sticky top-0 bg-white z-10">
        <span className="font-semibold text-sm text-gray-900">Filters</span>
        <div className="flex items-center gap-3">
          {hasFilters && (
            <button onClick={clearAll} className="text-xs text-primary font-medium hover:underline">
              Clear All
            </button>
          )}
          {onClose && (
            <button onClick={onClose} className="p-1 rounded-full hover:bg-gray-100 transition-colors">
              <X className="w-4 h-4 text-gray-500" />
            </button>
          )}
        </div>
      </div>

      {/* Scrollable sections */}
      <div className="flex-1 overflow-y-auto">
        {/* Category */}
        <AccordionSection title="Category" defaultOpen>
          <div className="space-y-1">
            <label className="flex items-center gap-2 cursor-pointer py-1">
              <input
                type="radio"
                name="category"
                checked={current.category === ''}
                onChange={() => update({ category: '', subcategory: '' })}
                className="accent-primary"
              />
              <span className="text-sm text-gray-700">All Categories</span>
            </label>
            {MARKET_CATEGORIES.map((cat) => (
              <div key={cat.slug}>
                <label className="flex items-center gap-2 cursor-pointer py-1">
                  <input
                    type="radio"
                    name="category"
                    checked={current.category === cat.slug}
                    onChange={() => update({ category: cat.slug, subcategory: '' })}
                    className="accent-primary"
                  />
                  <span className="text-sm text-gray-700">{cat.name}</span>
                </label>
                {current.category === cat.slug && (
                  <div className="ml-5 mt-1 space-y-1">
                    {cat.subcategories.map((sub) => (
                      <label key={sub.slug} className="flex items-center gap-2 cursor-pointer py-0.5">
                        <input
                          type="checkbox"
                          checked={current.subcategory === sub.slug}
                          onChange={() =>
                            update({ subcategory: current.subcategory === sub.slug ? '' : sub.slug })
                          }
                          className="accent-primary"
                        />
                        <span className="text-xs text-gray-600">{sub.name}</span>
                      </label>
                    ))}
                  </div>
                )}
              </div>
            ))}
          </div>
        </AccordionSection>

        {/* Location */}
        <AccordionSection title="Location" defaultOpen>
          <div className="flex flex-wrap gap-2 mb-3">
            {CITIES.map((city) => (
              <button
                key={city.slug}
                onClick={() => update({ city: city.slug, area: '' })}
                className={cn(
                  'px-3 py-1.5 rounded-full text-xs font-medium border transition-all',
                  current.city === city.slug
                    ? 'bg-primary text-white border-primary'
                    : 'border-gray-200 text-gray-600 hover:border-primary hover:text-primary'
                )}
              >
                {city.name}
              </button>
            ))}
          </div>
          {selectedCity && (
            <div className="space-y-1 mt-2 border-t border-gray-100 pt-2">
              {selectedCity.areas.slice(0, 8).map((area) => (
                <label key={area.slug} className="flex items-center gap-2 cursor-pointer py-0.5">
                  <input
                    type="checkbox"
                    checked={current.area === area.slug}
                    onChange={() => update({ area: current.area === area.slug ? '' : area.slug })}
                    className="accent-primary"
                  />
                  <span className="text-xs text-gray-600">{area.name}</span>
                </label>
              ))}
            </div>
          )}
        </AccordionSection>

        {/* Price Range */}
        <AccordionSection title="Price Range">
          <div className="flex gap-2 mb-3">
            <input
              type="number"
              placeholder="₹ Min"
              value={localMin}
              onChange={(e) => setLocalMin(e.target.value)}
              onBlur={applyPrice}
              className="flex-1 border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:border-primary"
            />
            <span className="self-center text-gray-400 text-sm">—</span>
            <input
              type="number"
              placeholder="₹ Max"
              value={localMax}
              onChange={(e) => setLocalMax(e.target.value)}
              onBlur={applyPrice}
              className="flex-1 border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:border-primary"
            />
          </div>
          <div className="flex flex-wrap gap-1.5">
            {PRICE_PRESETS.map((preset) => {
              const active =
                localMin === String(preset.min) && localMax === String(preset.max === 0 ? '' : preset.max)
              return (
                <button
                  key={preset.label}
                  onClick={() => {
                    const newMin = String(preset.min)
                    const newMax = preset.max === 0 ? '' : String(preset.max)
                    setLocalMin(newMin)
                    setLocalMax(newMax)
                    update({ min: newMin, max: newMax })
                  }}
                  className={cn(
                    'px-2.5 py-1 rounded-full text-xs border transition-all',
                    active
                      ? 'bg-primary text-white border-primary'
                      : 'border-gray-200 text-gray-600 hover:border-primary hover:text-primary'
                  )}
                >
                  {preset.label}
                </button>
              )
            })}
          </div>
        </AccordionSection>

        {/* Condition */}
        <AccordionSection title="Condition">
          <div className="flex flex-wrap gap-1.5">
            {CONDITION_OPTIONS.map((opt) => (
              <button
                key={opt.value}
                onClick={() => update({ condition: opt.value })}
                className={cn(
                  'px-3 py-1.5 rounded-full text-xs font-medium border transition-all',
                  current.condition === opt.value
                    ? 'bg-primary text-white border-primary'
                    : 'border-gray-200 text-gray-600 hover:border-primary hover:text-primary'
                )}
              >
                {opt.label}
              </button>
            ))}
          </div>
        </AccordionSection>

        {/* Listing Age */}
        <AccordionSection title="Posted">
          <div className="flex flex-wrap gap-1.5">
            {AGE_OPTIONS.map((opt) => (
              <button
                key={opt.value}
                onClick={() => update({ age: opt.value })}
                className={cn(
                  'px-3 py-1.5 rounded-full text-xs font-medium border transition-all',
                  current.age === opt.value
                    ? 'bg-primary text-white border-primary'
                    : 'border-gray-200 text-gray-600 hover:border-primary hover:text-primary'
                )}
              >
                {opt.label}
              </button>
            ))}
          </div>
        </AccordionSection>

        {/* Trust Filters */}
        <AccordionSection title="Seller Quality">
          <div className="space-y-3">
            <label className="flex items-center justify-between cursor-pointer">
              <span className="text-sm text-gray-700">Verified Sellers Only</span>
              <div
                onClick={() => update({ verified: current.verified ? '' : 'true' })}
                className={cn(
                  'relative w-10 h-5.5 rounded-full transition-colors cursor-pointer',
                  current.verified ? 'bg-primary' : 'bg-gray-200'
                )}
                style={{ height: '22px' }}
              >
                <div
                  className={cn(
                    'absolute top-0.5 w-4.5 h-4.5 bg-white rounded-full shadow transition-transform',
                    current.verified ? 'translate-x-5' : 'translate-x-0.5'
                  )}
                  style={{ width: '18px', height: '18px' }}
                />
              </div>
            </label>
            <label className="flex items-center justify-between cursor-pointer">
              <span className="text-sm text-gray-700">Featured Listings Only</span>
              <div
                onClick={() => update({ featured: current.featured ? '' : 'true' })}
                className={cn(
                  'relative rounded-full transition-colors cursor-pointer',
                  current.featured ? 'bg-primary' : 'bg-gray-200'
                )}
                style={{ width: '40px', height: '22px' }}
              >
                <div
                  className={cn(
                    'absolute top-0.5 bg-white rounded-full shadow transition-transform',
                    current.featured ? 'translate-x-5' : 'translate-x-0.5'
                  )}
                  style={{ width: '18px', height: '18px' }}
                />
              </div>
            </label>
          </div>
        </AccordionSection>
      </div>

      {/* Mobile apply button */}
      {onClose && (
        <div className="p-4 border-t border-gray-100">
          <button
            onClick={onClose}
            className="w-full bg-primary text-white font-semibold py-3 rounded-xl text-sm"
          >
            {resultCount !== undefined ? `Show ${resultCount} Results` : 'Apply Filters'}
          </button>
        </div>
      )}
    </div>
  )

  return inner
}

// Floating filter button for mobile
export function FilterFAB({ onClick, activeCount }: { onClick: () => void; activeCount: number }) {
  return (
    <button
      onClick={onClick}
      className="fixed bottom-20 left-4 bg-dark text-white px-4 py-2.5 rounded-full shadow-lg flex items-center gap-2 lg:hidden z-40 font-body text-sm font-medium"
    >
      <SlidersHorizontal className="w-4 h-4" />
      Filters
      {activeCount > 0 && (
        <span className="bg-accent text-white text-xs font-bold w-5 h-5 rounded-full flex items-center justify-center">
          {activeCount}
        </span>
      )}
    </button>
  )
}
