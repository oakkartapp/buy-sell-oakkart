import Link from 'next/link'
import { ArrowRight, Star, Users, ShieldCheck } from 'lucide-react'
import { cn } from '@/lib/utils/cn'
import { createClient } from '@/lib/supabase/server'
import { SERVICE_CATEGORIES, SERVICE_GROUPS } from '@/lib/constants/services'
import type { ServiceProviderBrowse } from '@/lib/types'
import ServiceCategoryIcon from '@/components/services/ServiceCategoryIcon'
import ProviderListCard from '@/components/services/ProviderListCard'
import ServicesLeadPanel from './ServicesLeadPanel'

export const revalidate = 300

export const metadata = {
  title: 'Home Services in Mumbai | Trusted Professionals — Oakkart',
  description:
    'Book verified plumbers, electricians, AC repair, cleaning and more in Mumbai. Check ratings, compare prices, contact on WhatsApp.',
  alternates: { canonical: 'https://oakkart.com/services' },
  openGraph: {
    title: 'Home Services in Mumbai | Oakkart Services',
    description: 'Book verified local service providers. Check ratings, compare prices.',
    url: 'https://oakkart.com/services',
    type: 'website' as const,
  },
}

async function fetchFeaturedProviders(): Promise<ServiceProviderBrowse[]> {
  const supabase = await createClient()
  const { data } = await (supabase as any)
    .from('service_providers')
    .select(
      'id, slug, business_name, service_category, services_offered, city, areas_served, experience_years, about, portfolio_photos, price_range_min, price_range_max, rating, review_count, response_time, is_verified, is_instant, total_bookings, subscription_tier, whatsapp, phone'
    )
    .eq('is_verified', true)
    .order('total_bookings', { ascending: false })
    .limit(6)
  return (data ?? []) as ServiceProviderBrowse[]
}

export default async function ServicesPage() {
  const featured = await fetchFeaturedProviders()

  return (
    <main className="min-h-screen bg-white">

      {/* ─── HERO ─────────────────────────────────────────────────── */}
      <section className="bg-white border-b border-gray-100 py-10 md:py-14">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="max-w-2xl">
            <h1 className="font-display text-3xl md:text-4xl font-bold text-gray-900 leading-tight">
              Home Services at Your Doorstep
            </h1>
            <p className="text-gray-600 mt-3 text-lg">
              Trusted professionals in Mumbai — AC repair, plumbing, cleaning and more.
            </p>

            {/* Social proof */}
            <div className="flex items-center gap-5 mt-5 flex-wrap">
              <span className="flex items-center gap-1.5 text-sm text-gray-700">
                <Star className="w-4 h-4 fill-amber-400 text-amber-400" />
                <span className="font-semibold">4.8</span> average rating
              </span>
              <span className="flex items-center gap-1.5 text-sm text-gray-700">
                <ShieldCheck className="w-4 h-4 text-green-600" />
                <span className="font-semibold">500+</span> verified providers
              </span>
              <span className="flex items-center gap-1.5 text-sm text-gray-700">
                <Users className="w-4 h-4 text-indigo-600" />
                <span className="font-semibold">31K+</span> community members
              </span>
            </div>
          </div>
        </div>
      </section>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 md:py-10">
        <div className="flex gap-8">
          {/* ─── Main content ─────────────────────────────────────── */}
          <div className="flex-1 min-w-0">

            {/* ─── Category icons ───────────────────────────────── */}
            <section className="mb-10">
              <div className="flex gap-6 overflow-x-auto scrollbar-hide pb-2 -mx-4 px-4 sm:mx-0 sm:px-0">
                {SERVICE_CATEGORIES.map((cat) => (
                  <ServiceCategoryIcon key={cat.slug} category={cat} showTime />
                ))}
              </div>
            </section>

            {/* ─── Most booked ──────────────────────────────────── */}
            {featured.length > 0 && (
              <section className="mb-10">
                <div className="flex items-center justify-between mb-5">
                  <div className="flex items-center gap-3">
                    <div className="w-1 h-8 bg-indigo-500 rounded-full" />
                    <div>
                      <h2 className="font-display font-bold text-xl text-gray-900">Most Booked in Mumbai</h2>
                      <p className="text-sm text-gray-500 mt-0.5">Verified professionals with top ratings</p>
                    </div>
                  </div>
                  <Link
                    href="/services/ac-repair"
                    className="text-sm text-indigo-600 font-medium hover:underline flex items-center gap-1"
                  >
                    See all <ArrowRight className="w-3.5 h-3.5" />
                  </Link>
                </div>

                <div className="space-y-3">
                  {featured.map((p) => (
                    <ProviderListCard key={p.id} provider={p} />
                  ))}
                </div>
              </section>
            )}

            {/* ─── Service groups ───────────────────────────────── */}
            <section className="mb-10">
              <div className="flex items-center gap-3 mb-5">
                <div className="w-1 h-8 bg-indigo-500 rounded-full" />
                <h2 className="font-display font-bold text-xl text-gray-900">Browse by Category</h2>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {SERVICE_GROUPS.map((group) => {
                  const groupCats = group.services
                    .map((s) => SERVICE_CATEGORIES.find((c) => c.slug === s))
                    .filter(Boolean)

                  return (
                    <div key={group.title} className="bg-white border border-gray-200 rounded-xl overflow-hidden hover:shadow-md transition-all duration-200">
                      <div className="flex items-center justify-between px-4 py-3 border-b border-gray-100">
                        <h3 className="font-bold text-sm text-gray-900">{group.title}</h3>
                        <Link
                          href={groupCats[0] ? `/services/${groupCats[0].slug}` : '/services'}
                          className="text-xs text-indigo-600 font-semibold hover:underline flex items-center gap-1"
                        >
                          See all <ArrowRight className="w-3 h-3" />
                        </Link>
                      </div>
                      <div className="grid grid-cols-2 divide-x divide-gray-100">
                        {groupCats.slice(0, 2).map((cat) => (
                          cat && (
                            <Link
                              key={cat.slug}
                              href={`/services/${cat.slug}`}
                              className="flex flex-col items-center px-2.5 pt-3 pb-2.5 hover:bg-gray-50 transition-colors group"
                            >
                              <div className="w-full aspect-[3/2] rounded-lg bg-indigo-50 flex items-center justify-center mb-2 group-hover:bg-indigo-100 transition-colors overflow-hidden">
                                <cat.icon className="w-8 h-8 text-indigo-400 group-hover:text-indigo-600 transition-colors" />
                              </div>
                              <span className="text-xs text-gray-800 font-medium text-center leading-tight">{cat.label}</span>
                              <span className="text-[10px] text-gray-400 mt-0.5">{cat.time}</span>
                            </Link>
                          )
                        ))}
                      </div>
                    </div>
                  )
                })}
              </div>
            </section>

            {/* ─── SEO text ─────────────────────────────────────── */}
            <section className="border-t border-gray-100 pt-8">
              <h2 className="font-display text-lg font-semibold text-gray-900 mb-3">
                Local Services in Mumbai
              </h2>
              <p className="text-sm text-gray-600 leading-relaxed">
                Oakkart connects Mumbai residents with trusted, verified local service providers.
                Whether you need an AC technician in Andheri, a plumber in Bandra, or home cleaning
                in Thane — compare providers, check real ratings, and contact directly on WhatsApp.
                No middlemen. No booking fees. Just local professionals you can trust.
              </p>
            </section>
          </div>

          {/* ─── Sticky right panel ───────────────────────────── */}
          <ServicesLeadPanel />
        </div>
      </div>
    </main>
  )
}
