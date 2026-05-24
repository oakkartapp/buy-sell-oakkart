'use client'

import { useState } from 'react'
import Link from 'next/link'
import { useRouter, useSearchParams } from 'next/navigation'
import { ChevronDown, X } from 'lucide-react'
import { cn } from '@/lib/utils/cn'
import type { ListingCardData } from '@/components/listings/ListingCard'
import FilterSidebar, { FilterFAB } from '@/components/search/FilterSidebar'
import BrowseTopBar from '@/components/search/BrowseTopBar'
import FeaturedListingsRow from '@/components/listings/FeaturedListingsRow'
import ListingGrid from '@/components/listings/ListingGrid'
import Modal from '@/components/ui/Modal'
import { MARKET_CATEGORIES } from '@/lib/constants/categories'

interface Props {
  initialListings: ListingCardData[]
  featuredListings: ListingCardData[]
  total: number
  city: string
  categorySlug: string
  categoryLabel?: string
  subcategories: string[]
  relatedSearches: string[]
  searchParams: Record<string, string | undefined>
}

function countActiveFilters(sp: Record<string, string | undefined>): number {
  let n = 0
  if (sp.city) n++
  if (sp.category) n++
  if (sp.condition) n++
  if (sp.min || sp.max) n++
  if (sp.area) n++
  if (sp.verified === 'true') n++
  return n
}

export default function MarketBrowseClient({
  initialListings,
  featuredListings,
  total,
  city,
  categorySlug,
  categoryLabel,
  subcategories,
  relatedSearches,
  searchParams,
}: Props) {
  const [view, setView] = useState<'grid' | 'list'>('grid')
  const [drawerOpen, setDrawerOpen] = useState(false)
  const [allCatsOpen, setAllCatsOpen] = useState(false)

  const router = useRouter()
  const urlSearchParams = useSearchParams()
  const currentSort = urlSearchParams.get('sort') ?? 'newest'

  const updateSort = (value: string) => {
    const params = new URLSearchParams(urlSearchParams.toString())
    params.set('sort', value)
    params.delete('page')
    router.push(`?${params.toString()}`, { scroll: false })
  }

  const activeFilters = countActiveFilters(searchParams)

  return (
    <div className="min-h-screen bg-gray-50">
      {/* ── Category navigation strip ──────────────────────────────── */}
      <nav className="bg-white border-b border-gray-200 sticky top-14 z-30">
        <div className="overflow-x-auto scrollbar-hide">
          <div className="flex items-center gap-1 px-4 py-2 min-w-max">
            {/* All categories toggle */}
            <button
              onClick={() => setAllCatsOpen((p) => !p)}
              className={cn(
                'px-3 py-1.5 rounded-full text-sm font-medium whitespace-nowrap transition-colors flex items-center gap-1',
                allCatsOpen || !categorySlug
                  ? 'bg-primary text-white'
                  : 'text-gray-600 hover:bg-gray-100'
              )}
            >
              All
              <ChevronDown className={cn('w-3.5 h-3.5 transition-transform duration-200', allCatsOpen && 'rotate-180')} />
            </button>
            {MARKET_CATEGORIES.map((cat) => (
              <Link
                key={cat.slug}
                href={`/market/${cat.slug}${city ? `?city=${encodeURIComponent(city)}` : ''}`}
                onClick={() => setAllCatsOpen(false)}
                className={cn(
                  'px-3 py-1.5 rounded-full text-sm font-medium whitespace-nowrap transition-colors',
                  categorySlug === cat.slug
                    ? 'bg-primary text-white'
                    : 'text-gray-600 hover:bg-gray-100'
                )}
              >
                {cat.name}
              </Link>
            ))}
          </div>
        </div>

        {/* ── All categories mega dropdown ──────────────────────────── */}
        {allCatsOpen && (
          <div className="absolute top-full left-0 right-0 bg-white border-b border-gray-200 shadow-xl z-40 max-h-[70vh] overflow-y-auto">
            <div className="p-4 md:p-6">
              <div className="flex items-center justify-between mb-4">
                <h2 className="font-semibold text-gray-900 text-sm">All Categories</h2>
                <button
                  onClick={() => setAllCatsOpen(false)}
                  className="text-gray-400 hover:text-gray-600 transition-colors"
                  aria-label="Close categories"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
              <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-x-6 gap-y-5">
                {MARKET_CATEGORIES.map((cat) => (
                  <div key={cat.slug}>
                    <Link
                      href={`/market/${cat.slug}${city ? `?city=${encodeURIComponent(city)}` : ''}`}
                      onClick={() => setAllCatsOpen(false)}
                      className="font-semibold text-sm text-gray-900 hover:text-primary transition-colors block mb-2"
                    >
                      {cat.name}
                    </Link>
                    <ul className="space-y-1">
                      {cat.subcategories.map((sub) => (
                        <li key={sub.slug}>
                          <Link
                            href={`/market/${cat.slug}?category=${sub.slug}${city ? `&city=${encodeURIComponent(city)}` : ''}`}
                            onClick={() => setAllCatsOpen(false)}
                            className="text-xs text-gray-500 hover:text-primary transition-colors block py-0.5"
                          >
                            {sub.name}
                          </Link>
                        </li>
                      ))}
                    </ul>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}
      </nav>

      {/* Backdrop — closes dropdown when clicking outside */}
      {allCatsOpen && (
        <div
          className="fixed inset-0 z-20"
          onClick={() => setAllCatsOpen(false)}
        />
      )}

      {/* ── Sidebar + main layout ────────────────────────────────────── */}
      <div className="flex gap-0">
        {/* Desktop sidebar */}
        <aside className="hidden lg:flex flex-col w-64 shrink-0 bg-white border-r border-gray-200 sticky top-[96px] self-start h-[calc(100vh-96px)] overflow-y-auto">
          <FilterSidebar resultCount={total} />
        </aside>

        {/* Main content */}
        <main className="flex-1 min-w-0 p-4 md:p-6">
          {/* AdSense banner — replace with live Google AdSense unit */}
          <div className="w-full mb-4 bg-gray-100 border border-dashed border-gray-300 rounded-lg flex items-center justify-center text-xs text-gray-400 h-[50px] md:h-[90px]">
            Advertisement
          </div>

          <BrowseTopBar
            count={total}
            city={city}
            categoryLabel={categoryLabel}
            categorySlug={categorySlug}
            view={view}
            onViewChange={setView}
          />

          {featuredListings.length > 0 && (
            <FeaturedListingsRow listings={featuredListings} />
          )}

          <ListingGrid
            key={JSON.stringify(searchParams)}
            initialListings={initialListings}
            total={total}
            view={view}
          />

          {/* SEO text block */}
          <section className="mt-12 py-8 border-t border-gray-100">
            <p className="text-sm text-gray-500 leading-relaxed max-w-3xl">
              Looking for second-hand {categoryLabel?.toLowerCase() ?? 'items'} in {city}?
              Oakkart has {total}+ verified listings from trusted local sellers across {city}.
              {subcategories.length > 0 && ` Browse ${subcategories.slice(0, 4).join(', ')} and more.`}
              {' '}Contact sellers directly on WhatsApp — no middleman, no commission.
              Oakkart is {city}&apos;s most trusted hyperlocal marketplace, backed by a community of 31,000+ members.
            </p>

            <div className="flex flex-wrap gap-2 mt-4">
              {relatedSearches.map((s) => (
                <Link
                  key={s}
                  href={`/market${categorySlug ? `/${categorySlug}` : ''}?city=${encodeURIComponent(city)}`}
                  className="text-xs bg-gray-100 hover:bg-gray-200 text-gray-700 px-3 py-1.5 rounded-full transition-colors"
                >
                  {s}
                </Link>
              ))}
            </div>
          </section>
        </main>
      </div>

      {/* Mobile filter FAB */}
      <FilterFAB onClick={() => setDrawerOpen(true)} activeCount={activeFilters} />

      {/* Mobile sticky bottom bar */}
      <div className="fixed bottom-0 left-0 right-0 bg-white border-t border-gray-200 px-4 py-3 flex gap-3 lg:hidden z-30">
        <button
          onClick={() => setDrawerOpen(true)}
          className="flex-1 border border-gray-300 text-gray-700 font-semibold text-sm py-2.5 rounded-xl flex items-center justify-center gap-2"
        >
          Filters {activeFilters > 0 && <span className="bg-primary text-white text-xs w-5 h-5 rounded-full flex items-center justify-center">{activeFilters}</span>}
        </button>
        <select
          value={currentSort}
          onChange={(e) => updateSort(e.target.value)}
          className="flex-1 border border-gray-300 text-gray-700 font-semibold text-sm py-2.5 rounded-xl text-center"
        >
          <option value="newest">Newest First</option>
          <option value="price_low">Price: Low to High</option>
          <option value="price_high">Price: High to Low</option>
          <option value="most_viewed">Most Viewed</option>
        </select>
      </div>
      <div className="h-16 lg:hidden" />

      {/* Mobile filter drawer */}
      <Modal open={drawerOpen} onClose={() => setDrawerOpen(false)} title="Filters" size="lg">
        <div className="-m-4 -mt-2">
          <FilterSidebar
            onClose={() => setDrawerOpen(false)}
            resultCount={total}
          />
        </div>
      </Modal>
    </div>
  )
}
