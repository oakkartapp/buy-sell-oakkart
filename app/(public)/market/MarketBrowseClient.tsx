'use client'

import { useState } from 'react'
import Link from 'next/link'
import type { ListingCardData } from '@/components/listings/ListingCard'
import FilterSidebar, { FilterFAB } from '@/components/search/FilterSidebar'
import BrowseTopBar from '@/components/search/BrowseTopBar'
import FeaturedListingsRow from '@/components/listings/FeaturedListingsRow'
import ListingGrid from '@/components/listings/ListingGrid'
import StickyLeadPanel from '@/components/leads/StickyLeadPanel'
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

  const activeFilters = countActiveFilters(searchParams)

  const relatedCategories = MARKET_CATEGORIES.filter((c) => c.slug !== categorySlug)
    .slice(0, 8)
    .map((c) => ({ name: c.name.split(' ')[0]!, slug: c.slug }))

  return (
    <div className="flex gap-0 min-h-screen bg-gray-50">
      {/* Desktop sidebar */}
      <aside className="hidden lg:flex flex-col w-64 shrink-0 bg-white border-r border-gray-200 sticky top-16 self-start h-[calc(100vh-64px)] overflow-y-auto">
        <FilterSidebar resultCount={total} />
      </aside>

      {/* Main content */}
      <main className="flex-1 min-w-0 p-4 md:p-6">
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
          initialListings={initialListings}
          total={total}
          view={view}
        />

        {/* SEO text block */}
        <section className="mt-12 py-8 border-t border-gray-100">
          <h2 className="font-display text-lg font-semibold text-gray-900 mb-3">
            Buy &amp; Sell {categoryLabel ?? 'Locally'} in {city}
          </h2>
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

      {/* Desktop right panel */}
      <StickyLeadPanel city={city} relatedCategories={relatedCategories} />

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
        <select className="flex-1 border border-gray-300 text-gray-700 font-semibold text-sm py-2.5 rounded-xl text-center">
          <option>Sort ▾</option>
          <option>Newest</option>
          <option>Price ↑</option>
          <option>Price ↓</option>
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
