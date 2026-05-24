'use client'

import { useState, useRef, useEffect } from 'react'
import { Search, MapPin, ChevronDown, TrendingUp, X } from 'lucide-react'
import { useRouter } from 'next/navigation'
import { cn } from '@/lib/utils/cn'
import { CITIES } from '@/lib/constants/cities'

const TRENDING_SEARCHES = [
  { query: 'AC Repair', category: 'Services' },
  { query: 'Used Sofa', category: 'Market' },
  { query: 'iPhone for sale', category: 'Market' },
  { query: 'Packers and Movers', category: 'Services' },
  { query: 'Furniture Manufacturer', category: 'Business' },
  { query: 'Used Washing Machine', category: 'Market' },
  { query: 'Electrician', category: 'Services' },
  { query: 'Wholesale Textile', category: 'Business' },
  { query: 'Second hand Bike', category: 'Market' },
  { query: 'Deep Cleaning', category: 'Services' },
]

interface SmartSearchBarProps {
  className?: string
}

function highlightMatch(text: string, query: string): React.ReactNode {
  if (!query) return text
  const idx = text.toLowerCase().indexOf(query.toLowerCase())
  if (idx === -1) return text
  return (
    <>
      {text.slice(0, idx)}
      <span className="font-semibold text-primary">{text.slice(idx, idx + query.length)}</span>
      {text.slice(idx + query.length)}
    </>
  )
}

export default function SmartSearchBar({ className }: SmartSearchBarProps) {
  const [query, setQuery] = useState('')
  const [showDropdown, setShowDropdown] = useState(false)
  const [cityOpen, setCityOpen] = useState(false)
  const [selectedCity, setSelectedCity] = useState('Mumbai')
  const router = useRouter()
  const wrapperRef = useRef<HTMLDivElement>(null)

  const filtered = query.length > 0
    ? TRENDING_SEARCHES.filter((s) =>
        s.query.toLowerCase().includes(query.toLowerCase())
      )
    : TRENDING_SEARCHES

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    if (!query.trim()) return
    setShowDropdown(false)
    router.push(`/search?q=${encodeURIComponent(query.trim())}`)
  }

  const handleSuggestionClick = (suggestion: string) => {
    setQuery(suggestion)
    setShowDropdown(false)
    router.push(`/search?q=${encodeURIComponent(suggestion)}`)
  }

  useEffect(() => {
    function handleClickOutside(e: MouseEvent) {
      if (wrapperRef.current && !wrapperRef.current.contains(e.target as Node)) {
        setShowDropdown(false)
        setCityOpen(false)
      }
    }
    document.addEventListener('mousedown', handleClickOutside)
    return () => document.removeEventListener('mousedown', handleClickOutside)
  }, [])

  return (
    <div ref={wrapperRef} className={cn('relative flex-1', className)}>
      <form
        onSubmit={handleSubmit}
        className="flex items-center border border-gray-200 rounded-xl bg-white hover:border-gray-300 focus-within:border-primary focus-within:ring-2 focus-within:ring-primary/10 transition-all h-10"
      >
        {/* City selector */}
        <div className="relative shrink-0">
          <button
            type="button"
            onClick={() => { setCityOpen(!cityOpen); setShowDropdown(false) }}
            className="flex items-center gap-1 px-3 border-r border-gray-200 text-dark font-body text-sm font-medium h-10 hover:bg-gray-50 rounded-l-xl transition-colors"
          >
            <MapPin className="w-3.5 h-3.5 text-primary shrink-0" />
            <span className="hidden sm:block max-w-[70px] truncate">{selectedCity}</span>
            <ChevronDown
              className={cn('w-3 h-3 text-muted transition-transform', cityOpen && 'rotate-180')}
            />
          </button>

          {cityOpen && (
            <div className="absolute top-full left-0 mt-1 bg-white border border-gray-200 rounded-xl shadow-lg z-50 py-1 min-w-[140px]">
              {CITIES.map((city) => (
                <button
                  key={city.slug}
                  type="button"
                  onClick={() => {
                    setSelectedCity(city.name)
                    setCityOpen(false)
                  }}
                  className={cn(
                    'w-full text-left px-3 py-2 font-body text-sm hover:bg-gray-50 transition-colors',
                    selectedCity === city.name ? 'text-primary font-medium' : 'text-dark'
                  )}
                >
                  {city.name}
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Search input */}
        <input
          type="text"
          value={query}
          placeholder="Search items, services, businesses..."
          className="flex-1 px-3 font-body text-sm text-dark placeholder:text-gray-400 focus:outline-none bg-transparent min-w-0"
          onFocus={() => setShowDropdown(true)}
          onChange={(e) => setQuery(e.target.value)}
        />

        {/* Clear button */}
        {query && (
          <button
            type="button"
            onClick={() => setQuery('')}
            className="p-1.5 mr-1 rounded-full hover:bg-gray-100 transition-colors shrink-0"
            aria-label="Clear search"
          >
            <X className="w-3.5 h-3.5 text-muted" />
          </button>
        )}

        {/* Search submit */}
        <button
          type="submit"
          className="bg-primary hover:bg-primary/90 text-white h-10 px-4 rounded-r-xl flex items-center justify-center transition-colors shrink-0"
          aria-label="Search"
        >
          <Search className="w-4 h-4" />
        </button>
      </form>

      {/* Suggestions dropdown */}
      {showDropdown && (
        <div className="absolute top-full left-0 right-0 bg-white border border-gray-200 rounded-xl shadow-lg mt-1 py-2 z-50 max-h-72 overflow-y-auto">
          <p className="px-4 py-1.5 font-body text-xs font-semibold text-muted uppercase tracking-wide">
            {query ? 'Suggestions' : 'Trending Searches'}
          </p>
          {filtered.length === 0 ? (
            <p className="px-4 py-3 font-body text-sm text-muted">No results found</p>
          ) : (
            filtered.map((item) => (
              <button
                key={item.query}
                type="button"
                onClick={() => handleSuggestionClick(item.query)}
                className="w-full flex items-center gap-3 px-4 py-2.5 hover:bg-gray-50 transition-colors text-left"
              >
                <TrendingUp className="w-4 h-4 text-muted shrink-0" />
                <span className="font-body text-sm text-dark flex-1">
                  {highlightMatch(item.query, query)}
                </span>
                <span className="font-body text-xs text-muted bg-gray-100 px-2 py-0.5 rounded-full shrink-0">
                  {item.category}
                </span>
              </button>
            ))
          )}
        </div>
      )}
    </div>
  )
}
