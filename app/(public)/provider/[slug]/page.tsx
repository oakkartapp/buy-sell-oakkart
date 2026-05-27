import { notFound } from 'next/navigation'
import Image from 'next/image'
import Link from 'next/link'
import {
  Star,
  MapPin,
  Clock,
  ShieldCheck,
  Zap,
  ChevronRight,
  Phone,
  MessageCircle,
  ImageIcon,
  CheckCircle2,
  Calendar,
  Award,
} from 'lucide-react'
import { createClient } from '@/lib/supabase/server'
import { SERVICE_CATEGORIES } from '@/lib/constants/services'
import { formatPrice } from '@/lib/utils/formatPrice'
import type { ServiceProviderDetail, ServicePackage } from '@/lib/types'
import ServicePackageCard from '@/components/services/ServicePackageCard'

export const revalidate = 300

type Props = {
  params: { slug: string }
}

interface Review {
  id: string
  rating: number
  comment: string | null
  reviewer_name: string | null
  helpful_count: number
  created_at: string
}

export async function generateMetadata({ params }: Props) {
  const supabase = await createClient()
  const { data } = await (supabase as any)
    .from('service_providers')
    .select('business_name, service_category, city, about, rating, review_count')
    .eq('slug', params.slug)
    .single()

  if (!data) return {}

  const cat = SERVICE_CATEGORIES.find((c) => c.slug === data.service_category)
  const catLabel = cat?.label ?? data.service_category ?? 'Service'
  const city = data.city ?? 'Mumbai'

  return {
    title: `${data.business_name} — ${catLabel} in ${city} | Oakkart`,
    description: data.about
      ? data.about.slice(0, 155)
      : `Hire ${data.business_name}, a trusted ${catLabel.toLowerCase()} in ${city}. ★${data.rating ?? '4.5'} rating · ${data.review_count ?? 0} reviews. Contact directly on WhatsApp.`,
    alternates: { canonical: `https://oakkart.com/provider/${params.slug}` },
    robots: { index: true, follow: true },
  }
}

async function fetchProvider(slug: string): Promise<ServiceProviderDetail | null> {
  const supabase = await createClient()
  const { data } = await (supabase as any)
    .from('service_providers')
    .select(
      'id, slug, business_name, service_category, services_offered, city, areas_served, experience_years, about, portfolio_photos, price_range_min, price_range_max, rating, review_count, response_time, is_verified, is_instant, total_bookings, subscription_tier, whatsapp, phone, availability_text, warranty_text, business_hours'
    )
    .eq('slug', slug)
    .single()
  return data as ServiceProviderDetail | null
}

async function fetchPackages(providerId: string): Promise<ServicePackage[]> {
  const supabase = await createClient()
  const { data } = await (supabase as any)
    .from('service_packages')
    .select('id, provider_id, name, description, what_is_included, service_type, tier, price, original_price, unit, duration_mins, is_most_booked, is_available, display_order')
    .eq('provider_id', providerId)
    .eq('is_available', true)
    .order('display_order', { ascending: true })
  return (data ?? []) as ServicePackage[]
}

async function fetchReviews(providerId: string): Promise<Review[]> {
  const supabase = await createClient()
  const { data } = await (supabase as any)
    .from('service_reviews')
    .select('id, rating, comment, reviewer_name, helpful_count, created_at')
    .eq('provider_id', providerId)
    .eq('is_visible', true)
    .order('created_at', { ascending: false })
    .limit(10)
  return (data ?? []) as Review[]
}

function RatingStars({ rating, size = 'sm' }: { rating: number; size?: 'sm' | 'md' }) {
  const w = size === 'md' ? 'w-5 h-5' : 'w-3.5 h-3.5'
  return (
    <span className="flex items-center gap-0.5">
      {[1, 2, 3, 4, 5].map((i) => (
        <Star
          key={i}
          className={`${w} ${i <= Math.round(rating) ? 'fill-amber-400 text-amber-400' : 'text-gray-300'}`}
        />
      ))}
    </span>
  )
}

function RatingBar({ label, count, total }: { label: string; count: number; total: number }) {
  const pct = total > 0 ? Math.round((count / total) * 100) : 0
  return (
    <div className="flex items-center gap-2 text-xs">
      <span className="w-6 text-right text-gray-600">{label}★</span>
      <div className="flex-1 h-1.5 bg-gray-100 rounded-full overflow-hidden">
        <div className="h-full bg-amber-400 rounded-full" style={{ width: `${pct}%` }} />
      </div>
      <span className="w-8 text-gray-500">{count}</span>
    </div>
  )
}

export default async function ProviderProfilePage({ params }: Props) {
  const [provider, allPackages, reviews] = await Promise.all([
    fetchProvider(params.slug),
    // packages fetched after provider; placeholder resolved below
    Promise.resolve([] as ServicePackage[]),
    Promise.resolve([] as Review[]),
  ])

  if (!provider) notFound()

  const [packages, providerReviews] = await Promise.all([
    fetchPackages(provider.id),
    fetchReviews(provider.id),
  ])

  const cat = SERVICE_CATEGORIES.find((c) => c.slug === provider.service_category)
  const catLabel = cat?.label ?? provider.service_category ?? 'Service'
  const city = provider.city ?? 'Mumbai'
  const heroPhoto = provider.portfolio_photos?.at(0) ?? null

  // Group packages by service_type
  const packageGroups = packages.reduce<Record<string, ServicePackage[]>>((acc, pkg) => {
    const key = pkg.service_type ?? 'Services'
    if (!acc[key]) acc[key] = []
    acc[key]!.push(pkg)
    return acc
  }, {})
  const serviceTypes = Object.keys(packageGroups)

  // Rating breakdown
  const ratingCounts = [5, 4, 3, 2, 1].map((star) => ({
    star,
    count: providerReviews.filter((r) => Math.round(r.rating) === star).length,
  }))

  const waUrl = provider.whatsapp
    ? `https://wa.me/91${provider.whatsapp}?text=${encodeURIComponent(`Hi ${provider.business_name ?? ''}, I found you on Oakkart and would like to enquire about your services.`)}`
    : null

  const callUrl = provider.phone ? `tel:+91${provider.phone}` : null

  // JSON-LD
  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'LocalBusiness',
    name: provider.business_name ?? '',
    description: provider.about ?? undefined,
    url: `https://oakkart.com/provider/${provider.slug}`,
    telephone: provider.phone ?? undefined,
    address: { '@type': 'PostalAddress', addressLocality: city, addressCountry: 'IN' },
    aggregateRating:
      provider.rating && provider.review_count
        ? {
            '@type': 'AggregateRating',
            ratingValue: provider.rating,
            reviewCount: provider.review_count,
          }
        : undefined,
    priceRange: provider.price_range_min ? `₹${provider.price_range_min}+` : undefined,
  }

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />

      <main className="min-h-screen bg-gray-50">
        {/* ─── Breadcrumb ──────────────────────────────────────────── */}
        <div className="bg-white border-b border-gray-100">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-2.5">
            <nav className="flex items-center gap-1.5 text-xs text-gray-500">
              <Link href="/" className="hover:text-gray-700">Home</Link>
              <ChevronRight className="w-3 h-3" />
              <Link href="/services" className="hover:text-gray-700">Services</Link>
              <ChevronRight className="w-3 h-3" />
              <Link href={`/services/${provider.service_category}`} className="hover:text-gray-700">{catLabel}</Link>
              <ChevronRight className="w-3 h-3" />
              <span className="text-gray-900 font-medium truncate max-w-[180px]">{provider.business_name}</span>
            </nav>
          </div>
        </div>

        {/* ─── Hero strip ──────────────────────────────────────────── */}
        <section className="bg-white border-b border-gray-200">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
            <div className="flex gap-5 items-start">
              {/* Photo */}
              <div className="relative w-24 h-24 sm:w-32 sm:h-32 rounded-2xl overflow-hidden bg-indigo-50 shrink-0">
                {heroPhoto ? (
                  <Image
                    src={heroPhoto}
                    alt={provider.business_name ?? catLabel}
                    fill
                    className="object-cover"
                    sizes="128px"
                    priority
                  />
                ) : (
                  <div className="absolute inset-0 flex items-center justify-center">
                    {cat && <cat.icon className="w-12 h-12 text-indigo-300" />}
                  </div>
                )}
              </div>

              {/* Info */}
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2 flex-wrap mb-1">
                  <span className="text-xs font-semibold text-indigo-600 bg-indigo-50 px-2 py-0.5 rounded-full">
                    {catLabel}
                  </span>
                  {provider.is_instant && (
                    <span className="text-xs font-bold text-white bg-indigo-600 px-2 py-0.5 rounded-full flex items-center gap-1">
                      <Zap className="w-3 h-3" /> INSTANT
                    </span>
                  )}
                  {provider.is_verified && (
                    <span className="text-xs font-semibold text-green-700 bg-green-50 px-2 py-0.5 rounded-full flex items-center gap-1">
                      <ShieldCheck className="w-3 h-3" /> Verified
                    </span>
                  )}
                </div>

                <h1 className="font-display text-xl sm:text-2xl font-bold text-gray-900 leading-tight">
                  {provider.business_name}
                </h1>

                <div className="flex items-center gap-3 mt-2 flex-wrap text-sm text-gray-600">
                  {provider.rating != null && (
                    <span className="flex items-center gap-1.5">
                      <RatingStars rating={provider.rating} />
                      <span className="font-bold text-gray-900">{provider.rating.toFixed(1)}</span>
                      <span className="text-gray-500">({provider.review_count} reviews)</span>
                    </span>
                  )}
                  {provider.experience_years != null && (
                    <span className="flex items-center gap-1 text-gray-600">
                      <Award className="w-3.5 h-3.5 text-gray-400" />
                      {provider.experience_years}+ yrs exp
                    </span>
                  )}
                  <span className="flex items-center gap-1 text-gray-600">
                    <MapPin className="w-3.5 h-3.5 text-gray-400" />
                    {city}
                  </span>
                  {provider.response_time && (
                    <span className="flex items-center gap-1 text-gray-600">
                      <Clock className="w-3.5 h-3.5 text-gray-400" />
                      Responds in {provider.response_time}
                    </span>
                  )}
                </div>

                {provider.availability_text && (
                  <p className="text-xs text-green-700 bg-green-50 inline-flex items-center gap-1 px-2 py-1 rounded-lg mt-2">
                    <Calendar className="w-3 h-3" /> {provider.availability_text}
                  </p>
                )}

                {/* Mobile CTAs */}
                <div className="flex gap-2 mt-3 sm:hidden">
                  {waUrl && (
                    <a
                      href={waUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="flex-1 bg-[#25D366] text-white text-sm font-semibold py-2.5 rounded-xl text-center"
                    >
                      WhatsApp
                    </a>
                  )}
                  {callUrl && (
                    <a
                      href={callUrl}
                      className="flex-1 border border-gray-300 text-gray-800 text-sm font-semibold py-2.5 rounded-xl text-center"
                    >
                      Call
                    </a>
                  )}
                </div>
              </div>
            </div>
          </div>
        </section>

        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
          <div className="flex gap-6 items-start">
            {/* ─── Left nav (service types) — desktop only ─────────── */}
            {serviceTypes.length > 1 && (
              <aside className="w-48 shrink-0 hidden lg:block">
                <nav className="sticky top-20 bg-white border border-gray-200 rounded-2xl overflow-hidden">
                  <p className="text-xs font-bold text-gray-500 uppercase tracking-wider px-4 pt-4 pb-2">
                    Services
                  </p>
                  {serviceTypes.map((st) => (
                    <a
                      key={st}
                      href={`#${st.replace(/\s+/g, '-').toLowerCase()}`}
                      className="flex items-center justify-between px-4 py-2.5 text-sm text-gray-700 hover:bg-indigo-50 hover:text-indigo-700 transition-colors border-t border-gray-100 first:border-0"
                    >
                      {st}
                      <ChevronRight className="w-3.5 h-3.5 text-gray-400" />
                    </a>
                  ))}
                </nav>
              </aside>
            )}

            {/* ─── Main content ────────────────────────────────────── */}
            <div className="flex-1 min-w-0 space-y-6">

              {/* Mobile service type tabs */}
              {serviceTypes.length > 1 && (
                <div className="flex gap-2 overflow-x-auto scrollbar-hide pb-1 -mx-4 px-4 sm:mx-0 sm:px-0 lg:hidden">
                  {serviceTypes.map((st) => (
                    <a
                      key={st}
                      href={`#${st.replace(/\s+/g, '-').toLowerCase()}`}
                      className="text-xs font-semibold px-3 py-1.5 rounded-full border border-gray-300 bg-white text-gray-700 hover:border-indigo-400 hover:text-indigo-700 whitespace-nowrap transition-colors"
                    >
                      {st}
                    </a>
                  ))}
                </div>
              )}

              {/* ─── Service packages ─────────────────────────────── */}
              {packages.length > 0 ? (
                serviceTypes.map((st) => (
                  <section
                    key={st}
                    id={st.replace(/\s+/g, '-').toLowerCase()}
                    className="scroll-mt-20"
                  >
                    <h2 className="font-display font-bold text-lg text-gray-900 mb-3">{st}</h2>
                    <div className="space-y-3">
                      {packageGroups[st]!.map((pkg) => (
                        <ServicePackageCard
                          key={pkg.id}
                          pkg={pkg}
                          providerSlug={provider.slug}
                          providerWhatsApp={provider.whatsapp}
                          providerName={provider.business_name}
                        />
                      ))}
                    </div>
                  </section>
                ))
              ) : (
                <div className="bg-white border border-gray-200 rounded-2xl p-8 text-center">
                  <p className="text-gray-500 text-sm">No service packages listed yet.</p>
                  {waUrl && (
                    <a
                      href={waUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="mt-4 inline-flex items-center gap-2 bg-indigo-600 text-white text-sm font-semibold px-5 py-2.5 rounded-xl"
                    >
                      <MessageCircle className="w-4 h-4" /> Ask on WhatsApp
                    </a>
                  )}
                </div>
              )}

              {/* ─── About & Portfolio ────────────────────────────── */}
              <section className="bg-white border border-gray-200 rounded-2xl p-5">
                <h2 className="font-display font-bold text-lg text-gray-900 mb-4">About</h2>

                {provider.about && (
                  <p className="text-sm text-gray-700 leading-relaxed mb-4">{provider.about}</p>
                )}

                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mb-4">
                  {provider.experience_years != null && (
                    <div className="bg-gray-50 rounded-xl p-3 text-center">
                      <p className="font-bold text-xl text-gray-900">{provider.experience_years}+</p>
                      <p className="text-xs text-gray-500 mt-0.5">Years exp.</p>
                    </div>
                  )}
                  {provider.total_bookings > 0 && (
                    <div className="bg-gray-50 rounded-xl p-3 text-center">
                      <p className="font-bold text-xl text-gray-900">{provider.total_bookings}+</p>
                      <p className="text-xs text-gray-500 mt-0.5">Bookings</p>
                    </div>
                  )}
                  {provider.rating != null && (
                    <div className="bg-gray-50 rounded-xl p-3 text-center">
                      <p className="font-bold text-xl text-gray-900">{provider.rating.toFixed(1)}</p>
                      <p className="text-xs text-gray-500 mt-0.5">Rating</p>
                    </div>
                  )}
                  {provider.response_time && (
                    <div className="bg-gray-50 rounded-xl p-3 text-center">
                      <p className="font-bold text-sm text-gray-900 leading-tight">{provider.response_time}</p>
                      <p className="text-xs text-gray-500 mt-0.5">Response</p>
                    </div>
                  )}
                </div>

                {/* Areas served */}
                {provider.areas_served?.length > 0 && (
                  <div className="mb-4">
                    <p className="text-xs font-bold text-gray-500 uppercase tracking-wider mb-2">Areas Covered</p>
                    <div className="flex flex-wrap gap-1.5">
                      {provider.areas_served.map((area) => (
                        <span key={area} className="text-xs bg-gray-100 text-gray-700 px-2.5 py-1 rounded-full">
                          {area}
                        </span>
                      ))}
                    </div>
                  </div>
                )}

                {/* Warranty */}
                {provider.warranty_text && (
                  <div className="flex items-start gap-2 bg-green-50 border border-green-100 rounded-xl p-3">
                    <ShieldCheck className="w-4 h-4 text-green-600 shrink-0 mt-0.5" />
                    <p className="text-sm text-green-800">{provider.warranty_text}</p>
                  </div>
                )}

                {/* Portfolio photos */}
                {provider.portfolio_photos?.length > 1 && (
                  <div className="mt-4">
                    <p className="text-xs font-bold text-gray-500 uppercase tracking-wider mb-2">Portfolio</p>
                    <div className="flex gap-2 overflow-x-auto scrollbar-hide pb-1">
                      {provider.portfolio_photos.slice(1).map((photo, i) => (
                        <div key={i} className="relative w-24 h-20 shrink-0 rounded-lg overflow-hidden bg-gray-100">
                          <Image
                            src={photo}
                            alt={`Portfolio ${i + 2}`}
                            fill
                            className="object-cover"
                            sizes="96px"
                          />
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </section>

              {/* ─── Reviews ──────────────────────────────────────── */}
              <section className="bg-white border border-gray-200 rounded-2xl p-5">
                <h2 className="font-display font-bold text-lg text-gray-900 mb-4">Reviews</h2>

                {providerReviews.length > 0 ? (
                  <>
                    <div className="flex items-center gap-6 mb-5">
                      <div className="text-center">
                        <p className="font-display text-5xl font-bold text-gray-900">
                          {provider.rating?.toFixed(1) ?? '—'}
                        </p>
                        {provider.rating != null && (
                          <RatingStars rating={provider.rating} size="md" />
                        )}
                        <p className="text-xs text-gray-500 mt-1">{provider.review_count} reviews</p>
                      </div>
                      <div className="flex-1 space-y-1">
                        {ratingCounts.map(({ star, count }) => (
                          <RatingBar
                            key={star}
                            label={String(star)}
                            count={count}
                            total={providerReviews.length}
                          />
                        ))}
                      </div>
                    </div>

                    <div className="space-y-4">
                      {providerReviews.map((review) => (
                        <div key={review.id} className="border-t border-gray-100 pt-4 first:border-0 first:pt-0">
                          <div className="flex items-center justify-between mb-1">
                            <span className="font-semibold text-sm text-gray-900">
                              {review.reviewer_name ?? 'Verified Customer'}
                            </span>
                            <RatingStars rating={review.rating} />
                          </div>
                          {review.comment && (
                            <p className="text-sm text-gray-700 leading-relaxed">{review.comment}</p>
                          )}
                          <p className="text-xs text-gray-400 mt-1">
                            {new Date(review.created_at).toLocaleDateString('en-IN', { month: 'short', year: 'numeric' })}
                          </p>
                        </div>
                      ))}
                    </div>
                  </>
                ) : (
                  <p className="text-sm text-gray-500">No reviews yet. Be the first to book!</p>
                )}
              </section>
            </div>

            {/* ─── Right sidebar ───────────────────────────────────── */}
            <aside className="w-72 shrink-0 hidden xl:block">
              <div className="sticky top-20 space-y-4">

                {/* CTAs */}
                <div className="bg-white border border-gray-200 rounded-2xl p-5">
                  {provider.price_range_min && (
                    <p className="text-xs text-gray-500 mb-1">Starting from</p>
                  )}
                  {provider.price_range_min && (
                    <p className="font-mono font-bold text-2xl text-gray-900 mb-4">
                      {formatPrice(provider.price_range_min)}
                    </p>
                  )}

                  <div className="space-y-2">
                    {waUrl && (
                      <a
                        href={waUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="w-full flex items-center justify-center gap-2 bg-[#25D366] hover:bg-[#20BD5C] text-white font-semibold text-sm py-3 rounded-xl transition-colors"
                      >
                        <MessageCircle className="w-4 h-4" /> WhatsApp
                      </a>
                    )}
                    {callUrl && (
                      <a
                        href={callUrl}
                        className="w-full flex items-center justify-center gap-2 border border-gray-300 hover:border-indigo-400 text-gray-800 font-semibold text-sm py-3 rounded-xl transition-colors"
                      >
                        <Phone className="w-4 h-4" /> Call Now
                      </a>
                    )}
                    <Link
                      href={`/services/${provider.service_category}`}
                      className="w-full flex items-center justify-center gap-2 bg-indigo-600 hover:bg-indigo-700 text-white font-semibold text-sm py-3 rounded-xl transition-colors"
                    >
                      Compare Providers
                    </Link>
                  </div>
                </div>

                {/* UC Promise */}
                <div className="bg-white border border-gray-200 rounded-2xl p-4">
                  <h3 className="font-semibold text-gray-900 text-sm mb-3">Oakkart Promise</h3>
                  <div className="space-y-2.5">
                    {[
                      { icon: ShieldCheck, label: 'Verified Professional', color: 'text-green-600' },
                      { icon: CheckCircle2, label: 'Hassle-free Service', color: 'text-indigo-600' },
                      { icon: Star, label: 'Transparent Pricing', color: 'text-amber-500' },
                      { icon: Clock, label: 'On-time Guarantee', color: 'text-blue-600' },
                    ].map(({ icon: Icon, label, color }) => (
                      <div key={label} className="flex items-center gap-2.5">
                        <Icon className={`w-4 h-4 shrink-0 ${color}`} />
                        <span className="text-sm text-gray-700">{label}</span>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Services offered */}
                {provider.services_offered?.length > 0 && (
                  <div className="bg-white border border-gray-200 rounded-2xl p-4">
                    <h3 className="font-semibold text-gray-900 text-xs uppercase tracking-wide mb-3">
                      Also Offers
                    </h3>
                    <div className="flex flex-wrap gap-1.5">
                      {provider.services_offered.slice(0, 8).map((s) => (
                        <span key={s} className="text-xs bg-gray-100 text-gray-700 px-2 py-1 rounded-full">
                          {s}
                        </span>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            </aside>
          </div>
        </div>

        {/* ─── Mobile sticky bottom bar ────────────────────────────── */}
        <div className="fixed bottom-0 left-0 right-0 bg-white border-t border-gray-200 px-4 py-3 flex items-center gap-3 sm:hidden z-40">
          <div className="flex-1">
            {provider.price_range_min ? (
              <>
                <p className="text-xs text-gray-500">Starts from</p>
                <p className="font-mono font-bold text-base text-gray-900">{formatPrice(provider.price_range_min)}</p>
              </>
            ) : (
              <p className="text-sm font-semibold text-gray-900">{provider.business_name}</p>
            )}
          </div>
          {callUrl && (
            <a
              href={callUrl}
              className="border border-gray-300 text-gray-800 font-semibold text-sm px-4 py-2.5 rounded-xl"
            >
              <Phone className="w-4 h-4" />
            </a>
          )}
          {waUrl && (
            <a
              href={waUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="flex-1 bg-[#25D366] text-white font-semibold text-sm py-2.5 rounded-xl text-center"
            >
              WhatsApp
            </a>
          )}
        </div>
      </main>
    </>
  )
}
