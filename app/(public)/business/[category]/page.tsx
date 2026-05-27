import { Suspense } from 'react'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import { ChevronRight, Building2 } from 'lucide-react'
import { createClient } from '@/lib/supabase/server'
import { BUSINESS_CATEGORIES, BUSINESS_AREAS_MUMBAI } from '@/lib/constants/business'
import type { BusinessBrowse } from '@/lib/types'
import SupplierCard from '@/components/business/SupplierCard'
import CategoryRFQPanel from './CategoryRFQPanel'

export const revalidate = 300

type Props = {
  params: { category: string }
  searchParams: { area?: string; verified?: string; export?: string; type?: string; page?: string }
}

export async function generateMetadata({ params }: Props) {
  const cat = BUSINESS_CATEGORIES.find((c) => c.slug === params.category)
  const label = cat?.label ?? params.category.replace(/-/g, ' ').replace(/\b\w/g, (c) => c.toUpperCase())
  return {
    title: `${label} Suppliers in Mumbai | Verified B2B — Oakkart`,
    description: `Find verified ${label.toLowerCase()} suppliers and manufacturers in Mumbai. Get bulk quotes, compare businesses, contact directly. No middlemen.`,
    alternates: { canonical: `https://oakkart.com/business/${params.category}` },
    robots: { index: true, follow: true },
  }
}

const PAGE_SIZE = 12

async function fetchBusinesses(category: string, searchParams: Props['searchParams']) {
  const supabase = await createClient()

  let query = (supabase as any)
    .from('business_profiles')
    .select(
      'id, slug, business_name, tagline, description, logo_url, banner_url, category, city, areas_served, phone, whatsapp, established_year, is_export_ready, is_verified, is_featured, rating, review_count, response_time, subscription_tier, business_type, gst_number',
      { count: 'exact' }
    )
    .eq('category', category)

  if (searchParams.area) query = query.contains('areas_served', [searchParams.area])
  if (searchParams.verified === 'true') query = query.eq('is_verified', true)
  if (searchParams.export === 'true') query = query.eq('is_export_ready', true)
  if (searchParams.type) query = query.eq('business_type', searchParams.type)

  query = query
    .order('is_featured', { ascending: false })
    .order('rating', { ascending: false })
    .order('is_verified', { ascending: false })

  const page = Number(searchParams.page ?? 1)
  const offset = (page - 1) * PAGE_SIZE
  const { data, count } = await query.range(offset, offset + PAGE_SIZE - 1)

  return {
    businesses: (data ?? []) as BusinessBrowse[],
    total: count ?? 0,
  }
}

export default async function BusinessCategoryPage({ params, searchParams }: Props) {
  const cat = BUSINESS_CATEGORIES.find((c) => c.slug === params.category)
  const label = cat?.label ?? params.category.replace(/-/g, ' ').replace(/\b\w/g, (c) => c.toUpperCase())

  const { businesses, total } = await fetchBusinesses(params.category, searchParams)

  const currentArea = searchParams.area ?? ''
  const currentType = searchParams.type ?? ''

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
          <nav className="flex items-center gap-1.5 text-xs text-gray-500 mb-2">
            <Link href="/" className="hover:text-gray-700">Home</Link>
            <ChevronRight className="w-3 h-3" />
            <Link href="/business" className="hover:text-gray-700">Business</Link>
            <ChevronRight className="w-3 h-3" />
            <span className="text-gray-900 font-medium">{label}</span>
          </nav>

          <div className="flex items-center justify-between gap-4 flex-wrap">
            <div>
              <h1 className="font-display text-xl font-bold text-gray-900">
                {label} Suppliers in Mumbai
              </h1>
              <p className="text-xs text-gray-500 mt-0.5">{total} businesses found</p>
            </div>

            <div className="flex items-center gap-2 flex-wrap">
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
              <Link
                href={buildUrl({ export: searchParams.export === 'true' ? undefined : 'true' })}
                className={
                  searchParams.export === 'true'
                    ? 'text-xs font-semibold px-3 py-1.5 rounded-lg border-2 border-blue-500 bg-blue-50 text-blue-700'
                    : 'text-xs font-semibold px-3 py-1.5 rounded-lg border border-gray-300 text-gray-700 hover:border-blue-400 transition-colors'
                }
              >
                🌐 Export-ready
              </Link>
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
        <div className="flex gap-6">
          {/* ─── Main content ───────────────────────────────────── */}
          <div className="flex-1 min-w-0">

            {/* Area chips */}
            <div className="flex gap-2 overflow-x-auto scrollbar-hide pb-1 mb-5 -mx-4 px-4 sm:mx-0 sm:px-0">
              <Link
                href={buildUrl({ area: undefined })}
                className={cn(
                  'text-xs font-semibold px-3 py-1.5 rounded-full border whitespace-nowrap transition-colors',
                  !currentArea
                    ? 'bg-teal-600 text-white border-teal-600'
                    : 'bg-white text-gray-700 border-gray-300 hover:border-teal-400'
                )}
              >
                All Areas
              </Link>
              {BUSINESS_AREAS_MUMBAI.map((area) => (
                <Link
                  key={area}
                  href={buildUrl({ area })}
                  className={cn(
                    'text-xs font-semibold px-3 py-1.5 rounded-full border whitespace-nowrap transition-colors',
                    currentArea === area
                      ? 'bg-teal-600 text-white border-teal-600'
                      : 'bg-white text-gray-700 border-gray-300 hover:border-teal-400'
                  )}
                >
                  {area}
                </Link>
              ))}
            </div>

            {/* Business list */}
            <Suspense fallback={
              <div className="space-y-3">
                {Array.from({ length: 5 }).map((_, i) => (
                  <div key={i} className="h-28 bg-white rounded-xl border border-gray-200 animate-pulse" />
                ))}
              </div>
            }>
              {businesses.length === 0 ? (
                <div className="text-center py-16 bg-white rounded-2xl border border-gray-200">
                  <div className="w-14 h-14 bg-gray-100 rounded-2xl flex items-center justify-center mx-auto mb-4">
                    <Building2 className="w-7 h-7 text-gray-400" />
                  </div>
                  <h3 className="font-semibold text-gray-900 mb-2">No businesses found</h3>
                  <p className="text-sm text-gray-500 max-w-xs mx-auto mb-6">
                    No {label.toLowerCase()} suppliers in this area yet. Post your requirement and we&apos;ll find one.
                  </p>
                  <Link
                    href="/business"
                    className="bg-teal-600 text-white font-semibold text-sm px-5 py-2.5 rounded-xl"
                  >
                    Post Requirement
                  </Link>
                </div>
              ) : (
                <div className="space-y-3">
                  {businesses.map((b) => (
                    <SupplierCard key={b.id} business={b} />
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
                    className="px-4 py-2 bg-teal-600 text-white rounded-lg text-sm font-medium hover:bg-teal-700"
                  >
                    Next →
                  </Link>
                )}
              </div>
            )}

            {/* SEO text */}
            <section className="mt-10 border-t border-gray-200 pt-8 bg-white rounded-xl p-6">
              <h2 className="font-display text-lg font-semibold text-gray-900 mb-3">
                {label} Suppliers in Mumbai
              </h2>
              <p className="text-sm text-gray-600 leading-relaxed">
                Find trusted {label.toLowerCase()} businesses in Mumbai on Oakkart. Compare GST-verified suppliers,
                check ratings, and send bulk enquiries directly. No commission, no middlemen — just direct
                B2B contact with local manufacturers and wholesalers.
              </p>
            </section>
          </div>

          {/* ─── Right sticky panel ─────────────────────────────── */}
          <CategoryRFQPanel category={params.category} categoryLabel={label} />
        </div>
      </div>
    </main>
  )
}

function cn(...classes: (string | boolean | undefined)[]) {
  return classes.filter(Boolean).join(' ')
}
