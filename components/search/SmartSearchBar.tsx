'use client'

import { useState, useRef, useEffect, useMemo } from 'react'
import Link from 'next/link'
import {
  Search,
  MapPin,
  ChevronDown,
  TrendingUp,
  X,
  ShoppingBag,
  Wrench,
  Building2,
  LayoutGrid,
} from 'lucide-react'
import { useRouter } from 'next/navigation'
import { cn } from '@/lib/utils/cn'
import { CITIES } from '@/lib/constants/cities'
import { debounce } from '@/lib/utils/debounce'

interface SuggestionItem {
  id: string
  label: string
  sublabel: string
  section: 'market' | 'services' | 'business'
  href: string
}

interface CategoryMatch {
  name: string
  slug: string
  section: 'market' | 'services' | 'business'
}

interface TrendingItem {
  query: string
  category: string
  section: string
}

interface SuggestionsData {
  type: 'trending' | 'results'
  query?: string
  results?: SuggestionItem[] | TrendingItem[]
  categories?: CategoryMatch[]
  totalFound?: number
}

interface SmartSearchBarProps {
  className?: string
  section?: 'home' | 'market' | 'services' | 'business'
  placeholder?: string
}

function SectionIcon({
  section,
  className,
}: {
  section: 'market' | 'services' | 'business'
  className?: string
}) {
  if (section === 'market') return <ShoppingBag className={className} />
  if (section === 'services') return <Wrench className={className} />
  return <Building2 className={className} />
}

function highlightMatch(text: string, query: string): React.ReactNode {
  if (!query) return text
  const escaped = query.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
  const regex = new RegExp(`(${escaped})`, 'i')
  const parts = text.split(new RegExp(`(${escaped})`, 'gi'))
  return parts.map((part, i) =>
    regex.test(part) ? (
      <strong key={i} className="text-primary">
        {part}
      </strong>
    ) : (
      part
    )
  )
}

export default function SmartSearchBar({ className, section = 'home', placeholder }: SmartSearchBarProps) {
  const [query, setQuery] = useState('')
  const [showDropdown, setShowDropdown] = useState(false)
  const [cityOpen, setCityOpen] = useState(false)
  const [selectedCity, setSelectedCity] = useState('Mumbai')
  const [suggestions, setSuggestions] = useState<SuggestionsData | null>(null)
  const [loading, setLoading] = useState(false)
  const router = useRouter()
  const wrapperRef = useRef<HTMLDivElement>(null)

  const debouncedFetch = useMemo(
    () =>
      debounce(async (q: string) => {
        setLoading(true)
        try {
          const res = await fetch(
            `/api/search/suggestions?q=${encodeURIComponent(q)}&limit=8&section=${section}`
          )
          if (res.ok) {
            const data = await res.json()
            setSuggestions(data)
          }
        } catch {
          // fail silently — search still works
        } finally {
          setLoading(false)
        }
      }, 250),
    []
  )

  useEffect(() => {
    debouncedFetch(query)
  }, [query, debouncedFetch])

  const getSectionBase = () => {
    if (section === 'market') return '/market'
    if (section === 'services') return '/services'
    if (section === 'business') return '/business'
    return '/search'
  }

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    if (!query.trim()) return
    setShowDropdown(false)
    const base = getSectionBase()
    const cityParam = section !== 'business' ? `&city=${encodeURIComponent(selectedCity)}` : ''
    router.push(`${base}?q=${encodeURIComponent(query.trim())}${cityParam}`)
  }

  const handleTrendingClick = (q: string) => {
    setQuery(q)
    setShowDropdown(false)
    const base = getSectionBase()
    const cityParam = section !== 'business' ? `&city=${encodeURIComponent(selectedCity)}` : ''
    router.push(`${base}?q=${encodeURIComponent(q)}${cityParam}`)
  }

  useEffect(() => {
    function handleClickOutside(e: MouseEvent) {
      if (wrapperRef.current && !wrapperRef.current.contains(e.target as Node)) {
        setShowDropdown(false)
        setCityOpen(false)
      }
    }
    function handleKeyDown(e: KeyboardEvent) {
      if (e.key === 'Escape') {
        setShowDropdown(false)
        setCityOpen(false)
      }
    }
    document.addEventListener('mousedown', handleClickOutside)
    document.addEventListener('keydown', handleKeyDown)
    return () => {
      document.removeEventListener('mousedown', handleClickOutside)
      document.removeEventListener('keydown', handleKeyDown)
    }
  }, [])

  const sectionColorClass = (section: string) => {
    if (section === 'market') return 'bg-amber-100'
    if (section === 'services') return 'bg-indigo-100'
    return 'bg-teal-100'
  }

  const sectionIconColorClass = (section: string) => {
    if (section === 'market') return 'text-amber-600'
    if (section === 'services') return 'text-indigo-600'
    return 'text-teal-600'
  }

  const sectionBadgeClass = (section: string) => {
    if (section === 'market') return 'bg-amber-100 text-amber-700'
    if (section === 'services') return 'bg-indigo-100 text-indigo-700'
    return 'bg-teal-100 text-teal-700'
  }

  const sectionLabel = (section: string) => {
    if (section === 'market') return 'Market'
    if (section === 'services') return 'Services'
    return 'Business'
  }

  const categoryHref = (cat: CategoryMatch) => {
    if (cat.section === 'market') return `/market/${cat.slug}`
    if (cat.section === 'services') return `/services/${cat.slug}`
    return `/business/${cat.slug}`
  }

  const isTrending = suggestions?.type === 'trending'
  const trendingItems = isTrending ? (suggestions?.results as TrendingItem[] | undefined) : undefined
  const resultItems = !isTrending ? (suggestions?.results as SuggestionItem[] | undefined) : undefined
  const categoryMatches = suggestions?.categories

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
            onClick={() => {
              setCityOpen(!cityOpen)
              setShowDropdown(false)
            }}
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
          placeholder={placeholder ?? 'Search items, services, businesses...'}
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

      {/* Dropdown */}
      {showDropdown && (
        <div className="absolute top-full left-0 right-0 bg-white border border-gray-200 rounded-xl shadow-lg mt-1 py-2 z-50 max-h-80 overflow-y-auto">
          {/* Loading skeletons */}
          {loading && (
            <div className="px-4 py-2 space-y-3">
              {[1, 2, 3].map((i) => (
                <div key={i} className="flex items-center gap-3 animate-pulse">
                  <div className="w-7 h-7 bg-gray-200 rounded-lg shrink-0" />
                  <div className="flex-1 space-y-1.5">
                    <div className="h-3 bg-gray-200 rounded w-2/3" />
                    <div className="h-2.5 bg-gray-100 rounded w-1/3" />
                  </div>
                </div>
              ))}
            </div>
          )}

          {/* Trending searches (no query or short query) */}
          {!loading && isTrending && trendingItems && trendingItems.length > 0 && (
            <div>
              <p className="px-4 py-2 text-[10px] font-bold text-gray-400 uppercase tracking-widest">
                Trending Searches
              </p>
              {trendingItems.map((item) => (
                <button
                  key={item.query}
                  type="button"
                  onClick={() => handleTrendingClick(item.query)}
                  className="w-full flex items-center gap-3 px-4 py-2.5 hover:bg-gray-50 transition-colors text-left"
                >
                  <TrendingUp className="w-4 h-4 text-gray-400 shrink-0" />
                  <span className="font-body text-sm text-gray-700 flex-1">{item.query}</span>
                  <span
                    className={cn(
                      'text-[10px] font-semibold px-2 py-0.5 rounded-full shrink-0',
                      sectionBadgeClass(item.section)
                    )}
                  >
                    {item.category}
                  </span>
                </button>
              ))}
            </div>
          )}

          {/* Query results */}
          {!loading && !isTrending && (
            <>
              {/* Category matches */}
              {categoryMatches && categoryMatches.length > 0 && (
                <div>
                  <p className="px-4 py-2 text-[10px] font-bold text-gray-400 uppercase tracking-widest">
                    Browse Category
                  </p>
                  {categoryMatches.map((cat) => (
                    <Link
                      key={cat.slug}
                      href={categoryHref(cat)}
                      onClick={() => setShowDropdown(false)}
                      className="flex items-center gap-3 px-4 py-2.5 hover:bg-gray-50 transition-colors"
                    >
                      <LayoutGrid className="w-4 h-4 text-gray-400 shrink-0" />
                      <span className="text-sm text-gray-700 flex-1">
                        Browse all &ldquo;{cat.name}&rdquo;
                      </span>
                      <span className="ml-auto text-xs text-gray-400 shrink-0">Category →</span>
                    </Link>
                  ))}
                </div>
              )}

              {/* Specific results */}
              {resultItems && resultItems.length > 0 && (
                <div>
                  <p className="px-4 py-2 text-[10px] font-bold text-gray-400 uppercase tracking-widest">
                    Results
                  </p>
                  {resultItems.map((item) => (
                    <Link
                      key={item.id}
                      href={item.href}
                      onClick={() => setShowDropdown(false)}
                      className="flex items-center gap-3 px-4 py-2.5 hover:bg-gray-50 transition-colors"
                    >
                      <div
                        className={cn(
                          'w-7 h-7 rounded-lg flex items-center justify-center shrink-0',
                          sectionColorClass(item.section)
                        )}
                      >
                        <SectionIcon
                          section={item.section}
                          className={cn('w-3.5 h-3.5', sectionIconColorClass(item.section))}
                        />
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="text-sm text-gray-800 truncate font-medium">
                          {highlightMatch(item.label, query)}
                        </p>
                        <p className="text-xs text-gray-500 truncate">{item.sublabel}</p>
                      </div>
                      <span
                        className={cn(
                          'text-[10px] font-semibold px-2 py-0.5 rounded-full shrink-0',
                          sectionBadgeClass(item.section)
                        )}
                      >
                        {sectionLabel(item.section)}
                      </span>
                    </Link>
                  ))}
                </div>
              )}

              {/* Empty results */}
              {(!resultItems || resultItems.length === 0) &&
                (!categoryMatches || categoryMatches.length === 0) && (
                  <p className="px-4 py-3 font-body text-sm text-muted">No results found</p>
                )}
            </>
          )}

          {/* Footer: search all */}
          {query.trim().length >= 2 && (
            <div className="border-t border-gray-100 px-4 py-2.5 mt-1">
              <button
                type="button"
                onClick={() => {
                  setShowDropdown(false)
                  const base = getSectionBase()
                  const cityParam = section !== 'business' ? `&city=${encodeURIComponent(selectedCity)}` : ''
                  router.push(`${base}?q=${encodeURIComponent(query.trim())}${cityParam}`)
                }}
                className="flex items-center gap-2 text-sm text-primary font-semibold hover:underline"
              >
                <Search className="w-4 h-4" />
                Search all results for &ldquo;{query}&rdquo;
              </button>
            </div>
          )}
        </div>
      )}
    </div>
  )
}
