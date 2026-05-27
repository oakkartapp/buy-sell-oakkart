import { Suspense } from 'react'
import Link from 'next/link'
import { ArrowRight, ShieldCheck, TrendingUp, Globe2 } from 'lucide-react'
import { createClient } from '@/lib/supabase/server'
import { BUSINESS_CATEGORIES } from '@/lib/constants/business'
import type { BusinessBrowse } from '@/lib/types'
import SupplierCard from '@/components/business/SupplierCard'
import BusinessRFQPanel from './BusinessRFQPanel'

export const revalidate = 300

export const metadata = {
  title: 'Business Directory & B2B Suppliers in Mumbai | Oakkart Business',
  description:
    'Find verified wholesalers, manufacturers and suppliers in Mumbai. Get bulk quotes, contact businesses directly. Affordable IndiaMart alternative.',
  alternates: { canonical: 'https://oakkart.com/business' },
  openGraph: {
    title: 'Business Directory & B2B Suppliers in Mumbai | Oakkart Business',
    description: 'Find verified wholesalers, manufacturers and suppliers in Mumbai.',
    url: 'https://oakkart.com/business',
    type: 'website' as const,
  },
}

async function fetchFeaturedBusinesses(): Promise<BusinessBrowse[]> {
  const supabase = await createClient()
  const { data } = await (supabase as any)
    .from('business_profiles')
    .select(
      'id, slug, business_name, tagline, description, logo_url, banner_url, category, city, areas_served, phone, whatsapp, established_year, is_export_ready, is_verified, is_featured, rating, review_count, response_time, subscription_tier, business_type, gst_number'
    )
    .eq('is_verified', true)
    .order('is_featured', { ascending: false })
    .order('rating', { ascending: false })
    .limit(8)
  return (data ?? []) as BusinessBrowse[]
}

async function fetchRecentBusinesses(): Promise<BusinessBrowse[]> {
  const supabase = await createClient()
  const { data } = await (supabase as any)
    .from('business_profiles')
    .select(
      'id, slug, business_name, tagline, description, logo_url, banner_url, category, city, areas_served, phone, whatsapp, established_year, is_export_ready, is_verified, is_featured, rating, review_count, response_time, subscription_tier, business_type, gst_number'
    )
    .order('created_at', { ascending: false })
    .limit(6)
  return (data ?? []) as BusinessBrowse[]
}

export default async function BusinessPage() {
  const [featured, recent] = await Promise.all([fetchFeaturedBusinesses(), fetchRecentBusinesses()])

  return (
    <main className="min-h-screen bg-white">

      {/* ─── Hero ─────────────────────────────────────────────────── */}
      <section className="bg-white border-b border-gray-100 py-10 md:py-14">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="max-w-2xl">
            <h1 className="font-display text-3xl md:text-4xl font-bold text-gray-900 leading-tight">
              B2B Marketplace for Mumbai Businesses
            </h1>
            <p className="text-gray-600 mt-3 text-lg">
              Find verified manufacturers, wholesalers & suppliers. Get bulk quotes direct.
            </p>

            <div className="flex items-center gap-5 mt-5 flex-wrap">
              <span className="flex items-center gap-1.5 text-sm text-gray-700">
                <ShieldCheck className="w-4 h-4 text-green-600" />
                <span className="font-semibold">200+</span> verified businesses
              </span>
              <span className="flex items-center gap-1.5 text-sm text-gray-700">
                <TrendingUp className="w-4 h-4 text-teal-600" />
                <span className="font-semibold">₹0</span> platform fees
              </span>
              <span className="flex items-center gap-1.5 text-sm text-gray-700">
                <Globe2 className="w-4 h-4 text-blue-600" />
                <span className="font-semibold">Export-ready</span> suppliers
              </span>
            </div>
          </div>
        </div>
      </section>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 md:py-10">
        <div className="flex gap-8">
          {/* ─── Main content ─────────────────────────────────────── */}
          <div className="flex-1 min-w-0">

            {/* ─── Category grid ───────────────────────────────────── */}
            <section className="mb-10">
              <div className="grid grid-cols-4 sm:grid-cols-8 gap-3">
                {BUSINESS_CATEGORIES.map((cat) => (
                  <Link
                    key={cat.slug}
                    href={`/business/${cat.slug}`}
                    className="flex flex-col items-center gap-2 p-3 rounded-xl border border-gray-100 hover:border-teal-300 hover:shadow-sm transition-all group"
                  >
                    <div className={`w-11 h-11 rounded-xl flex items-center justify-center ${cat.color} group-hover:scale-105 transition-transform`}>
                      <cat.icon className="w-5 h-5" />
                    </div>
                    <span className="text-xs text-gray-700 font-medium text-center leading-tight">{cat.label}</span>
                  </Link>
                ))}
              </div>
            </section>

            {/* ─── Featured suppliers ──────────────────────────────── */}
            {featured.length > 0 && (
              <section className="mb-10">
                <div className="flex items-center justify-between mb-5">
                  <div className="flex items-center gap-3">
                    <div className="w-1 h-8 bg-teal-500 rounded-full" />
                    <div>
                      <h2 className="font-display font-bold text-xl text-gray-900">Verified Suppliers</h2>
                      <p className="text-sm text-gray-500 mt-0.5">GST registered & background checked</p>
                    </div>
                  </div>
                  <Link
                    href="/business/wholesale"
                    className="text-sm text-teal-600 font-medium hover:underline flex items-center gap-1"
                  >
                    See all <ArrowRight className="w-3.5 h-3.5" />
                  </Link>
                </div>

                <Suspense fallback={<div className="space-y-3">{Array.from({ length: 4 }).map((_, i) => <div key={i} className="h-28 bg-gray-100 rounded-xl animate-pulse" />)}</div>}>
                  <div className="space-y-3">
                    {featured.map((b) => (
                      <SupplierCard key={b.id} business={b} />
                    ))}
                  </div>
                </Suspense>
              </section>
            )}

            {/* ─── Browse by category ──────────────────────────────── */}
            <section className="mb-10">
              <div className="flex items-center gap-3 mb-5">
                <div className="w-1 h-8 bg-teal-500 rounded-full" />
                <h2 className="font-display font-bold text-xl text-gray-900">Browse by Industry</h2>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {BUSINESS_CATEGORIES.map((cat) => (
                  <Link
                    key={cat.slug}
                    href={`/business/${cat.slug}`}
                    className="flex items-center gap-4 p-4 bg-white border border-gray-200 rounded-xl hover:shadow-md hover:border-teal-200 transition-all group"
                  >
                    <div className={`w-12 h-12 rounded-xl flex items-center justify-center shrink-0 ${cat.color} group-hover:scale-105 transition-transform`}>
                      <cat.icon className="w-6 h-6" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <h3 className="font-semibold text-gray-900 text-sm">{cat.label}</h3>
                      <p className="text-xs text-gray-500 mt-0.5">Find {cat.label.toLowerCase()} suppliers</p>
                    </div>
                    <ArrowRight className="w-4 h-4 text-gray-400 group-hover:text-teal-600 transition-colors shrink-0" />
                  </Link>
                ))}
              </div>
            </section>

            {/* ─── Recently listed ─────────────────────────────────── */}
            {recent.length > 0 && (
              <section className="mb-10">
                <div className="flex items-center gap-3 mb-5">
                  <div className="w-1 h-8 bg-teal-500 rounded-full" />
                  <h2 className="font-display font-bold text-xl text-gray-900">Recently Listed</h2>
                </div>
                <div className="space-y-3">
                  {recent.map((b) => (
                    <SupplierCard key={b.id} business={b} compact />
                  ))}
                </div>
              </section>
            )}

            {/* ─── SEO text ─────────────────────────────────────────── */}
            <section className="border-t border-gray-100 pt-8">
              <h2 className="font-display text-lg font-semibold text-gray-900 mb-3">
                B2B Business Directory in Mumbai
              </h2>
              <p className="text-sm text-gray-600 leading-relaxed">
                Oakkart Business connects buyers with verified manufacturers, wholesalers, and traders in Mumbai.
                Whether you&apos;re sourcing textile from Dharavi, machinery from Kurla, or packaged goods from Navi Mumbai —
                find GST-verified businesses, compare quotes, and contact directly. No middlemen. No commission.
              </p>
            </section>
          </div>

          {/* ─── Sticky RFQ panel ──────────────────────────────────── */}
          <BusinessRFQPanel />
        </div>
      </div>
    </main>
  )
}
