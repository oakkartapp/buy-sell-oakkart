import { Suspense } from 'react'
import { redirect } from 'next/navigation'
import { createClient } from '@/lib/supabase/server'
import { getModuleSettings } from '@/lib/settings/getModuleSettings'
import type { Metadata } from 'next'
import type { ListingCardData } from '@/components/listings/ListingCard'
import ListingGrid, { ListingGridSkeleton } from '@/components/listings/ListingGrid'
import FilterSidebar, { FilterFAB } from '@/components/search/FilterSidebar'
import SearchResultsHeader from '@/components/search/SearchResultsHeader'
import SearchSectionTabs from '@/components/search/SearchSectionTabs'
import SearchEmptyState from '@/components/search/SearchEmptyState'
import ServicesSearchResults from '@/components/search/ServicesSearchResults'
import BusinessSearchResults from '@/components/search/BusinessSearchResults'
import SearchPageClient from './SearchPageClient'

export const dynamic = 'force-dynamic'

const PAGE_SIZE = 24

interface SearchPageProps {
  searchParams: {
    q?: string
    section?: string
    city?: string
    category?: string
    min?: string
    max?: string
    condition?: string
    page?: string
  }
}

export async function generateMetadata({ searchParams }: SearchPageProps): Promise<Metadata> {
  const q = searchParams.q ?? ''
  const city = searchParams.city ?? ''

  if (!q) {
    return {
      title: 'Search Listings, Services & Businesses | Oakkart',
      description:
        'Search across thousands of verified listings, local services and businesses on Oakkart.',
      robots: { index: false, follow: true },
    }
  }

  const locationLabel = city ? `in ${city}` : 'near you'

  return {
    title: `"${q}" ${locationLabel} | Search Results — Oakkart`,
    description: `Search results for "${q}" ${locationLabel}. Find verified listings, local services and businesses on Oakkart.`,
    robots: { index: false, follow: true },
    openGraph: {
      title: `Search: "${q}" ${locationLabel} | Oakkart`,
    },
  }
}

export default async function SearchPage({ searchParams }: SearchPageProps) {
  const q = searchParams.q?.trim() ?? ''
  const section = searchParams.section ?? 'all'
  const city = searchParams.city ?? ''
  const category = searchParams.category ?? ''
  const condition = searchParams.condition ?? ''
  const minPrice = searchParams.min ?? ''
  const maxPrice = searchParams.max ?? ''
  const page = Math.max(1, parseInt(searchParams.page ?? '1'))
  const offset = (page - 1) * PAGE_SIZE

  const [supabase, modules] = await Promise.all([createClient(), getModuleSettings()])

  // Redirect away from disabled section tabs
  if (section === 'business' && !modules.business) {
    const params = new URLSearchParams()
    if (q) params.set('q', q)
    redirect(params.size > 0 ? `/search?${params.toString()}` : '/search')
  }

  const needsListings = section === 'all' || section === 'market'

  let listings: unknown[] | null = null
  let listingCount: number | null = null

  if (needsListings) {
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    let listingQuery = (supabase as any)
      .from('listings')
      .select(
        `id, title, slug, price, is_negotiable, is_free,
         photos, city, area, category, condition,
         is_featured, views_count, published_at,
         whatsapp, created_at,
         seller_profiles ( display_name, is_verified, rating )`,
        { count: 'exact' }
      )
      .eq('status', 'active')

    if (q) listingQuery = listingQuery.textSearch('title', q, { type: 'websearch', config: 'english' })
    if (city) listingQuery = listingQuery.eq('city', city)
    if (category) listingQuery = listingQuery.eq('category', category)
    if (condition) listingQuery = listingQuery.eq('condition', condition)
    if (minPrice) listingQuery = listingQuery.gte('price', parseInt(minPrice))
    if (maxPrice) listingQuery = listingQuery.lte('price', parseInt(maxPrice))

    listingQuery = listingQuery
      .order('is_featured', { ascending: false })
      .order('published_at', { ascending: false })
      .range(offset, offset + PAGE_SIZE - 1)

    const result = await listingQuery
    listings = result.data
    listingCount = result.count
  }

  // Section counts (parallel lightweight queries)
  const [marketCountRes, servicesCountRes, businessCountRes] = await Promise.all([
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    q
      ? (supabase as any)
          .from('listings')
          .select('id', { count: 'exact', head: true })
          .eq('status', 'active')
          .textSearch('title', q, { type: 'websearch' })
      : // eslint-disable-next-line @typescript-eslint/no-explicit-any
        (supabase as any)
          .from('listings')
          .select('id', { count: 'exact', head: true })
          .eq('status', 'active'),
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    q
      ? (supabase as any)
          .from('service_providers')
          .select('id', { count: 'exact', head: true })
          .textSearch('business_name', q, { type: 'websearch' })
      : // eslint-disable-next-line @typescript-eslint/no-explicit-any
        (supabase as any)
          .from('service_providers')
          .select('id', { count: 'exact', head: true }),
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    q
      ? (supabase as any)
          .from('business_profiles')
          .select('id', { count: 'exact', head: true })
          .textSearch('business_name', q, { type: 'websearch' })
      : // eslint-disable-next-line @typescript-eslint/no-explicit-any
        (supabase as any)
          .from('business_profiles')
          .select('id', { count: 'exact', head: true }),
  ])

  const marketCount = (marketCountRes.count as number | null) ?? 0
  const servicesCount = (servicesCountRes.count as number | null) ?? 0
  const businessCount = (businessCountRes.count as number | null) ?? 0

  const totalCount =
    section === 'all'
      ? marketCount + servicesCount + businessCount
      : section === 'market'
      ? marketCount
      : section === 'services'
      ? servicesCount
      : businessCount

  const allListings = (listings ?? []) as ListingCardData[]
  const activeFilterCount = [city, category, condition, minPrice, maxPrice].filter(Boolean).length

  return (
    <main className="min-h-screen bg-gray-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
        <SearchResultsHeader
          query={q}
          totalCount={totalCount}
          city={city || undefined}
        />

        <SearchSectionTabs
          query={q}
          activeSection={section}
          counts={{ market: marketCount, services: servicesCount, business: businessCount }}
          modules={modules}
        />

        <div className="flex gap-6">
          {/* Sidebar — desktop only */}
          {(section === 'all' || section === 'market') && (
            <aside className="hidden lg:block w-72 flex-shrink-0">
              <div className="bg-white rounded-2xl border border-gray-200 overflow-hidden sticky top-20">
                <Suspense fallback={null}>
                  <FilterSidebar resultCount={listingCount ?? 0} />
                </Suspense>
              </div>
            </aside>
          )}

          {/* Results */}
          <div className="flex-1 min-w-0">
            {section === 'services' ? (
              <Suspense fallback={<ListingGridSkeleton count={6} />}>
                <ServicesSearchResults query={q} city={city || undefined} />
              </Suspense>
            ) : section === 'business' ? (
              <Suspense fallback={<ListingGridSkeleton count={6} />}>
                <BusinessSearchResults query={q} city={city || undefined} />
              </Suspense>
            ) : allListings.length > 0 ? (
              <ListingGrid
                initialListings={allListings}
                total={listingCount ?? 0}
                view="grid"
              />
            ) : (
              <SearchEmptyState query={q} section={section} />
            )}
          </div>
        </div>
      </div>

      {/* Mobile filter FAB — only for market/all tabs */}
      {needsListings && (
        <SearchPageClient
          resultCount={listingCount ?? 0}
          activeFilterCount={activeFilterCount}
        />
      )}
    </main>
  )
}
