import { Suspense, Fragment } from 'react'
import Link from 'next/link'
import { ArrowRight, ChevronRight, Wrench } from 'lucide-react'
import { cn } from '@/lib/utils/cn'
import { createClient } from '@/lib/supabase/server'
import { SERVICE_CATEGORIES, SERVICE_AREAS_MUMBAI } from '@/lib/constants/services'
import type { ServiceProviderBrowse } from '@/lib/types'
import ProviderListCard from '@/components/services/ProviderListCard'
import { ProviderSkeletonList } from '@/components/services/ProviderSkeleton'
import InlineLeadCapture from '@/components/services/InlineLeadCapture'
import CategoryLeadPanel from './CategoryLeadPanel'
import SortSelect from './SortSelect'

export const revalidate = 300

type Props = {
  params: { category: string }
  searchParams: { city?: string; area?: string; sort?: string; verified?: string; page?: string }
}

export async function generateMetadata({ params }: Props) {
  const cat = SERVICE_CATEGORIES.find((c) => c.slug === params.category)
  const label = cat?.label ?? params.category.replace(/-/g, ' ').replace(/\b\w/g, (c) => c.toUpperCase())
  return {
    title: `${label} in Mumbai | Hire Verified ${label} — Oakkart`,
    description: `Find verified ${label.toLowerCase()} in Mumbai. Compare ratings, prices, and contact directly on WhatsApp. 500+ trusted professionals.`,
    alternates: { canonical: `https://oakkart.com/services/${params.category}` },
    robots: { index: true, follow: true },
  }
}

const PAGE_SIZE = 10

async function fetchProviders(category: string, searchParams: Props['searchParams']) {
  const supabase = await createClient()

  let query = (supabase as any)
    .from('service_providers')
    .select(
      'id, slug, business_name, service_category, services_offered, city, areas_served, experience_years, about, portfolio_photos, price_range_min, price_range_max, rating, review_count, response_time, is_verified, is_instant, total_bookings, subscription_tier, whatsapp, phone',
      { count: 'exact' }
    )
    .eq('service_category', category)

  if (searchParams.city) query = query.eq('city', searchParams.city.toLowerCase())
  if (searchParams.area) query = query.contains('areas_served', [searchParams.area])
  if (searchParams.verified === 'true') query = query.eq('is_verified', true)

  const sort = searchParams.sort ?? 'relevant'
  if (sort === 'rated') query = query.order('rating', { ascending: false })
  else if (sort === 'price_low') query = query.order('price_range_min', { ascending: true })
  else if (sort === 'fastest') query = query.order('is_instant', { ascending: false }).order('total_bookings', { ascending: false })
  else query = query.order('total_bookings', { ascending: false }).order('is_verified', { ascending: false })

  const page = Number(searchParams.page ?? 1)
  const offset = (page - 1) * PAGE_SIZE
  const { data, count } = await query.range(offset, offset + PAGE_SIZE - 1)

  return {
    providers: (data ?? []) as ServiceProviderBrowse[],
    total: count ?? 0,
  }
}

async function fetchFeatured(category: string): Promise<ServiceProviderBrowse[]> {
  const supabase = await createClient()
  const { data } = await (supabase as any)
    .from('service_providers')
    .select(
      'id, slug, business_name, service_category, services_offered, city, areas_served, experience_years, about, portfolio_photos, price_range_min, price_range_max, rating, review_count, response_time, is_verified, is_instant, total_bookings, subscription_tier, whatsapp, phone'
    )
    .eq('service_category', category)
    .eq('is_verified', true)
    .neq('subscription_tier', 'free')
    .order('total_bookings', { ascending: false })
    .limit(4)
  return (data ?? []) as ServiceProviderBrowse[]
}

const SORT_VALUES = ['relevant', 'rated', 'price_low', 'fastest']

export default async function ServiceCategoryPage({ params, searchParams }: Props) {
  const cat = SERVICE_CATEGORIES.find((c) => c.slug === params.category)
  const label = cat?.label ?? params.category.replace(/-/g, ' ').replace(/\b\w/g, (c) => c.toUpperCase())

  const [{ providers, total }, featured] = await Promise.all([
    fetchProviders(params.category, searchParams),
    fetchFeatured(params.category),
  ])

  const currentSort = searchParams.sort ?? 'relevant'
  const currentArea = searchParams.area ?? ''
  const city = searchParams.city ?? 'Mumbai'

  const sortUrls = Object.fromEntries(
    SORT_VALUES.map((v) => [v, buildUrl({ sort: v })])
  )

  function buildUrl(updates: Record<string, string | undefined>) {
    const p = new URLSearchParams()
    const merged = { ...searchParams, ...updates }
    Object.entries(merged).forEach(([k, v]) => { if (v) p.set(k, v) })
    return `?${p.toString()}`
  }

  return (
    <main className="min-h-screen bg-gray-50">

      {/* ─── Top bar ──────────────────────────────────────────────── */}
      <div className="bg-white border-b border-gray-200 sticky top-0 z-30">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-3">
          {/* Breadcrumb */}
          <nav className="flex items-center gap-1.5 text-xs text-gray-500 mb-2">
            <Link href="/" className="hover:text-gray-700">Home</Link>
            <ChevronRight className="w-3 h-3" />
            <Link href="/services" className="hover:text-gray-700">Services</Link>
            <ChevronRight className="w-3 h-3" />
            <span className="text-gray-900 font-medium">{label}</span>
          </nav>

          <div className="flex items-center justify-between gap-4 flex-wrap">
            <div>
              <h1 className="font-display text-xl font-bold text-gray-900">
                {label} in Mumbai
              </h1>
              <p className="text-xs text-gray-500 mt-0.5">{total} professionals found</p>
            </div>

            <div className="flex items-center gap-2">
              {/* Sort */}
              <SortSelect currentSort={currentSort} sortUrls={sortUrls} />

              <Link
                href={buildUrl({ verified: searchParams.verified === 'true' ? undefined : 'true' })}
                className={
                  searchParams.verified === 'true'
                    ? 'text-xs font-semibold px-3 py-1.5 rounded-lg border-2 border-green-500 bg-green-50 text-green-700'
                    : 'text-xs font-semibold px-3 py-1.5 rounded-lg border border-gray-300 text-gray-700 hover:border-green-400 transition-colors'
                }
              >
                ✓ Verified only
              </Link>
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
        <div className="flex gap-6">
          {/* ─── Main content ───────────────────────────────────── */}
          <div className="flex-1 min-w-0">

            {/* Area filter chips */}
            <div className="flex gap-2 overflow-x-auto scrollbar-hide pb-1 mb-5 -mx-4 px-4 sm:mx-0 sm:px-0">
              <Link
                href={buildUrl({ area: undefined })}
                className={cn(
                  'text-xs font-semibold px-3 py-1.5 rounded-full border whitespace-nowrap transition-colors',
                  !currentArea
                    ? 'bg-indigo-600 text-white border-indigo-600'
                    : 'bg-white text-gray-700 border-gray-300 hover:border-indigo-400'
                )}
              >
                All Areas
              </Link>
              {SERVICE_AREAS_MUMBAI.map((area) => (
                <Link
                  key={area}
                  href={buildUrl({ area })}
                  className={cn(
                    'text-xs font-semibold px-3 py-1.5 rounded-full border whitespace-nowrap transition-colors',
                    currentArea === area
                      ? 'bg-indigo-600 text-white border-indigo-600'
                      : 'bg-white text-gray-700 border-gray-300 hover:border-indigo-400'
                  )}
                >
                  {area}
                </Link>
              ))}
            </div>

            {/* Featured providers row */}
            {featured.length > 0 && (
              <section className="mb-6">
                <p className="text-xs font-bold text-gray-500 uppercase tracking-wider mb-3">
                  ⭐ Customers&apos; Top Picks
                </p>
                <div className="flex gap-3 overflow-x-auto scrollbar-hide pb-2 -mx-4 px-4 sm:mx-0 sm:px-0">
                  {featured.map((p) => (
                    <div key={p.id} className="w-72 shrink-0">
                      <ProviderListCard provider={p} />
                    </div>
                  ))}
                </div>
              </section>
            )}

            {/* Provider list */}
            <Suspense fallback={<ProviderSkeletonList count={5} />}>
              {providers.length === 0 ? (
                <div className="text-center py-16 bg-white rounded-2xl border border-gray-200">
                  <div className="w-14 h-14 bg-gray-100 rounded-2xl flex items-center justify-center mx-auto mb-4">
                    <Wrench className="w-7 h-7 text-gray-400" />
                  </div>
                  <h3 className="font-semibold text-gray-900 mb-2">No providers found</h3>
                  <p className="text-sm text-gray-500 max-w-xs mx-auto mb-6">
                    No {label.toLowerCase()} providers in this area yet. Post your requirement and we&apos;ll find one.
                  </p>
                  <Link
                    href="/post-requirement"
                    className="bg-indigo-600 text-white font-semibold text-sm px-5 py-2.5 rounded-xl"
                  >
                    Post Requirement
                  </Link>
                </div>
              ) : (
                <div className="space-y-3">
                  {providers.map((provider, idx) => (
                    <Fragment key={provider.id}>
                      <ProviderListCard provider={provider} />
                      {(idx + 1) % 6 === 0 && idx < providers.length - 1 && (
                        <InlineLeadCapture category={params.category} city={city} />
                      )}
                    </Fragment>
                  ))}
                </div>
              )}
            </Suspense>

            {/* Pagination */}
            {total > PAGE_SIZE && (
              <div className="flex items-center justify-center gap-2 mt-8">
                {Number(searchParams.page ?? 1) > 1 && (
                  <Link
                    href={buildUrl({ page: String(Number(searchParams.page ?? 1) - 1) })}
                    className="px-4 py-2 border border-gray-300 rounded-lg text-sm font-medium text-gray-700 hover:bg-gray-50"
                  >
                    ← Previous
                  </Link>
                )}
                {total > PAGE_SIZE * Number(searchParams.page ?? 1) && (
                  <Link
                    href={buildUrl({ page: String(Number(searchParams.page ?? 1) + 1) })}
                    className="px-4 py-2 bg-indigo-600 text-white rounded-lg text-sm font-medium hover:bg-indigo-700"
                  >
                    Next →
                  </Link>
                )}
              </div>
            )}

            {/* SEO text */}
            <section className="mt-10 border-t border-gray-200 pt-8 bg-white rounded-xl p-6">
              <h2 className="font-display text-lg font-semibold text-gray-900 mb-3">
                {label} in Mumbai
              </h2>
              <p className="text-sm text-gray-600 leading-relaxed">
                Find trusted {label.toLowerCase()} professionals in Mumbai. Compare ratings, check experience,
                and contact directly via WhatsApp. All providers on Oakkart are verified by our team.
                Get free quotes with no booking fees — just direct contact with local professionals.
              </p>
            </section>
          </div>

          {/* ─── Right sticky panel ─────────────────────────────── */}
          <CategoryLeadPanel category={params.category} categoryLabel={label} city={city} />
        </div>
      </div>
    </main>
  )
}

