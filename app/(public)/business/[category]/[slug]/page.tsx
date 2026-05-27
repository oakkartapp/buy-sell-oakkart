import { notFound } from 'next/navigation'
import Image from 'next/image'
import Link from 'next/link'
import {
  Star,
  MapPin,
  CheckCircle,
  Globe,
  Phone,
  MessageCircle,
  Building2,
  ChevronRight,
  Clock,
  Award,
  ShieldCheck,
  Package,
} from 'lucide-react'
import { createClient } from '@/lib/supabase/server'
import { BUSINESS_CATEGORIES } from '@/lib/constants/business'
import { formatPrice } from '@/lib/utils/formatPrice'
import type { BusinessDetail, BusinessProductCard } from '@/lib/types'
import ProductCard from '@/components/business/ProductCard'
import RFQForm from '@/components/business/RFQForm'

export const revalidate = 300

type Props = {
  // [category] folder doubles as city segment in this URL structure
  params: { category: string; slug: string }
}

interface BusinessReview {
  id: string
  rating: number
  comment: string | null
  reviewer_name: string | null
  created_at: string
}

export async function generateMetadata({ params }: Props) {
  const supabase = await createClient()
  const { data } = await (supabase as any)
    .from('business_profiles')
    .select('business_name, category, city, tagline, rating, review_count')
    .eq('slug', params.slug)
    .single()

  if (!data) return {}

  const cat = BUSINESS_CATEGORIES.find((c) => c.slug === data.category)
  const catLabel = cat?.label ?? data.category ?? 'Business'

  return {
    title: `${data.business_name} — ${catLabel} Supplier in ${data.city ?? 'Mumbai'} | Oakkart`,
    description: data.tagline
      ? data.tagline
      : `${data.business_name} is a verified ${catLabel.toLowerCase()} supplier in ${data.city ?? 'Mumbai'}. ★${data.rating ?? '4+'} rating · ${data.review_count ?? 0} reviews. Get bulk quotes directly.`,
    alternates: { canonical: `https://oakkart.com/business/${params.category}/${params.slug}` },
    robots: { index: true, follow: true },
  }
}

async function fetchBusiness(slug: string): Promise<BusinessDetail | null> {
  const supabase = await createClient()
  const { data } = await (supabase as any)
    .from('business_profiles')
    .select(
      'id, slug, business_name, tagline, description, logo_url, banner_url, category, city, areas_served, phone, whatsapp, established_year, is_export_ready, is_verified, is_featured, rating, review_count, response_time, subscription_tier, business_type, gst_number, address, website, certifications, gst_verification_status, business_hours, social_links, total_enquiries, views_count'
    )
    .eq('slug', slug)
    .single()
  return data as BusinessDetail | null
}

async function fetchProducts(businessId: string): Promise<BusinessProductCard[]> {
  const supabase = await createClient()
  const { data } = await (supabase as any)
    .from('business_products')
    .select('id, title, slug, photos, price, price_unit, show_price, min_order_quantity, moq_unit, specifications')
    .eq('business_id', businessId)
    .eq('is_active', true)
    .order('is_featured', { ascending: false })
    .order('created_at', { ascending: false })
    .limit(12)
  return (data ?? []) as BusinessProductCard[]
}

async function fetchReviews(businessId: string): Promise<BusinessReview[]> {
  const supabase = await createClient()
  const { data } = await (supabase as any)
    .from('business_reviews')
    .select('id, rating, comment, reviewer_name, created_at')
    .eq('business_id', businessId)
    .eq('is_visible', true)
    .order('created_at', { ascending: false })
    .limit(8)
  return (data ?? []) as BusinessReview[]
}

export default async function BusinessStorefrontPage({ params }: Props) {
  const [business, allProducts, reviews] = await Promise.all([
    fetchBusiness(params.slug),
    Promise.resolve([] as BusinessProductCard[]),
    Promise.resolve([] as BusinessReview[]),
  ])

  if (!business) notFound()

  const [products, businessReviews] = await Promise.all([
    fetchProducts(business.id),
    fetchReviews(business.id),
  ])

  const cat = BUSINESS_CATEGORIES.find((c) => c.slug === business.category)
  const catLabel = cat?.label ?? business.category ?? 'Business'
  const city = business.city ?? 'Mumbai'
  const yearsSince = business.established_year
    ? new Date().getFullYear() - business.established_year
    : null

  const waUrl = business.whatsapp
    ? `https://wa.me/91${business.whatsapp}?text=${encodeURIComponent(`Hi ${business.business_name}, I found you on Oakkart and would like to discuss a business requirement.`)}`
    : null

  const callUrl = business.phone ? `tel:+91${business.phone}` : null

  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'LocalBusiness',
    name: business.business_name,
    description: business.description ?? business.tagline ?? undefined,
    url: `https://oakkart.com/business/${params.category}/${params.slug}`,
    telephone: business.phone ?? undefined,
    address: {
      '@type': 'PostalAddress',
      streetAddress: business.address ?? undefined,
      addressLocality: city,
      addressCountry: 'IN',
    },
    aggregateRating:
      business.rating && business.review_count
        ? { '@type': 'AggregateRating', ratingValue: business.rating, reviewCount: business.review_count }
        : undefined,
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
              <Link href="/business" className="hover:text-gray-700">Business</Link>
              <ChevronRight className="w-3 h-3" />
              {business.category && (
                <>
                  <Link href={`/business/${business.category}`} className="hover:text-gray-700">{catLabel}</Link>
                  <ChevronRight className="w-3 h-3" />
                </>
              )}
              <span className="text-gray-900 font-medium truncate max-w-[180px]">{business.business_name}</span>
            </nav>
          </div>
        </div>

        {/* ─── Hero / Banner ───────────────────────────────────────── */}
        {business.banner_url && (
          <div className="relative h-32 sm:h-48 bg-gray-200 overflow-hidden">
            <Image src={business.banner_url} alt={business.business_name} fill className="object-cover" sizes="100vw" priority />
            <div className="absolute inset-0 bg-gradient-to-t from-black/40 to-transparent" />
          </div>
        )}

        {/* ─── Profile strip ───────────────────────────────────────── */}
        <section className="bg-white border-b border-gray-200">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-5">
            <div className="flex gap-4 items-start">
              {/* Logo */}
              <div className={`relative w-20 h-20 sm:w-24 sm:h-24 rounded-xl bg-gray-100 border border-gray-200 overflow-hidden shrink-0 ${business.banner_url ? '-mt-10 ring-4 ring-white' : ''}`}>
                {business.logo_url ? (
                  <Image src={business.logo_url} alt={business.business_name} fill className="object-contain p-1" sizes="96px" />
                ) : (
                  <div className="absolute inset-0 flex items-center justify-center">
                    <Building2 className="w-10 h-10 text-gray-300" />
                  </div>
                )}
              </div>

              {/* Info */}
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2 flex-wrap mb-1">
                  {cat && (
                    <span className="text-xs font-semibold text-teal-700 bg-teal-50 px-2 py-0.5 rounded-full">
                      {catLabel}
                    </span>
                  )}
                  {business.business_type && (
                    <span className="text-xs text-gray-500">{business.business_type}</span>
                  )}
                  {business.is_verified && (
                    <span className="text-xs font-semibold text-green-700 bg-green-50 border border-green-200 px-2 py-0.5 rounded-full flex items-center gap-1">
                      <CheckCircle className="w-3 h-3" /> Verified
                    </span>
                  )}
                  {business.is_export_ready && (
                    <span className="text-xs font-semibold text-blue-700 bg-blue-50 border border-blue-200 px-2 py-0.5 rounded-full flex items-center gap-1">
                      <Globe className="w-3 h-3" /> Export-ready
                    </span>
                  )}
                  {business.gst_number && (
                    <span className="text-xs font-semibold text-purple-700 bg-purple-50 border border-purple-200 px-2 py-0.5 rounded-full">
                      GST ✓
                    </span>
                  )}
                </div>

                <h1 className="font-display text-xl sm:text-2xl font-bold text-gray-900 leading-tight">
                  {business.business_name}
                </h1>

                {business.tagline && (
                  <p className="text-sm text-gray-600 mt-0.5">{business.tagline}</p>
                )}

                <div className="flex items-center gap-3 mt-2 flex-wrap text-sm text-gray-600">
                  {business.rating != null && (
                    <span className="flex items-center gap-1.5">
                      <Star className="w-4 h-4 fill-amber-400 text-amber-400" />
                      <span className="font-bold text-gray-900">{business.rating.toFixed(1)}</span>
                      <span className="text-gray-500">({business.review_count} reviews)</span>
                    </span>
                  )}
                  {yearsSince && (
                    <span className="flex items-center gap-1 text-gray-600">
                      <Award className="w-3.5 h-3.5 text-gray-400" />
                      {yearsSince} yrs in business
                    </span>
                  )}
                  <span className="flex items-center gap-1 text-gray-600">
                    <MapPin className="w-3.5 h-3.5 text-gray-400" />
                    {city}
                  </span>
                  {business.response_time && (
                    <span className="flex items-center gap-1 text-gray-600">
                      <Clock className="w-3.5 h-3.5 text-gray-400" />
                      Responds in {business.response_time}
                    </span>
                  )}
                </div>

                {/* Mobile CTAs */}
                <div className="flex gap-2 mt-3 sm:hidden">
                  {waUrl && (
                    <a href={waUrl} target="_blank" rel="noopener noreferrer"
                      className="flex-1 bg-[#25D366] text-white text-sm font-semibold py-2.5 rounded-xl text-center"
                    >
                      WhatsApp
                    </a>
                  )}
                  {callUrl && (
                    <a href={callUrl}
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
            {/* ─── Main content ────────────────────────────────────── */}
            <div className="flex-1 min-w-0 space-y-6">

              {/* ─── About ───────────────────────────────────────── */}
              <section className="bg-white border border-gray-200 rounded-2xl p-5">
                <h2 className="font-display font-bold text-lg text-gray-900 mb-4">About the Company</h2>

                {business.description && (
                  <p className="text-sm text-gray-700 leading-relaxed mb-4">{business.description}</p>
                )}

                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mb-4">
                  {yearsSince && (
                    <div className="bg-gray-50 rounded-xl p-3 text-center">
                      <p className="font-bold text-xl text-gray-900">{yearsSince}+</p>
                      <p className="text-xs text-gray-500 mt-0.5">Years old</p>
                    </div>
                  )}
                  {business.total_enquiries > 0 && (
                    <div className="bg-gray-50 rounded-xl p-3 text-center">
                      <p className="font-bold text-xl text-gray-900">{business.total_enquiries}+</p>
                      <p className="text-xs text-gray-500 mt-0.5">Enquiries</p>
                    </div>
                  )}
                  {business.rating != null && (
                    <div className="bg-gray-50 rounded-xl p-3 text-center">
                      <p className="font-bold text-xl text-gray-900">{business.rating.toFixed(1)}</p>
                      <p className="text-xs text-gray-500 mt-0.5">Rating</p>
                    </div>
                  )}
                  {business.response_time && (
                    <div className="bg-gray-50 rounded-xl p-3 text-center">
                      <p className="font-bold text-sm text-gray-900 leading-tight">{business.response_time}</p>
                      <p className="text-xs text-gray-500 mt-0.5">Response</p>
                    </div>
                  )}
                </div>

                {/* Details grid */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 text-sm">
                  {business.address && (
                    <div className="flex items-start gap-2">
                      <MapPin className="w-4 h-4 text-gray-400 shrink-0 mt-0.5" />
                      <span className="text-gray-700">{business.address}</span>
                    </div>
                  )}
                  {business.website && (
                    <div className="flex items-center gap-2">
                      <Globe className="w-4 h-4 text-gray-400 shrink-0" />
                      <a href={business.website} target="_blank" rel="noopener noreferrer"
                        className="text-teal-700 hover:underline truncate"
                      >
                        {business.website.replace(/^https?:\/\//, '')}
                      </a>
                    </div>
                  )}
                  {business.established_year && (
                    <div className="flex items-center gap-2">
                      <Award className="w-4 h-4 text-gray-400 shrink-0" />
                      <span className="text-gray-700">Est. {business.established_year}</span>
                    </div>
                  )}
                  {business.gst_number && (
                    <div className="flex items-center gap-2">
                      <ShieldCheck className="w-4 h-4 text-gray-400 shrink-0" />
                      <span className="text-gray-700">GST: {business.gst_number}</span>
                    </div>
                  )}
                </div>

                {/* Areas served */}
                {business.areas_served?.length > 0 && (
                  <div className="mt-4">
                    <p className="text-xs font-bold text-gray-500 uppercase tracking-wider mb-2">Areas Covered</p>
                    <div className="flex flex-wrap gap-1.5">
                      {business.areas_served.map((area) => (
                        <span key={area} className="text-xs bg-gray-100 text-gray-700 px-2.5 py-1 rounded-full">
                          {area}
                        </span>
                      ))}
                    </div>
                  </div>
                )}

                {/* Certifications */}
                {business.certifications?.length > 0 && (
                  <div className="mt-4">
                    <p className="text-xs font-bold text-gray-500 uppercase tracking-wider mb-2">Certifications</p>
                    <div className="flex flex-wrap gap-1.5">
                      {business.certifications.map((cert) => (
                        <span key={cert} className="text-xs bg-green-50 border border-green-200 text-green-700 px-2.5 py-1 rounded-full flex items-center gap-1">
                          <CheckCircle className="w-3 h-3" /> {cert}
                        </span>
                      ))}
                    </div>
                  </div>
                )}
              </section>

              {/* ─── Products catalogue ──────────────────────────── */}
              {products.length > 0 && (
                <section className="bg-white border border-gray-200 rounded-2xl p-5">
                  <div className="flex items-center gap-2 mb-4">
                    <Package className="w-5 h-5 text-teal-600" />
                    <h2 className="font-display font-bold text-lg text-gray-900">Products & Services</h2>
                  </div>
                  <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                    {products.map((product) => (
                      <ProductCard
                        key={product.id}
                        product={product}
                        businessSlug={business.slug}
                        businessCity={city}
                        businessWhatsApp={business.whatsapp}
                        businessName={business.business_name}
                      />
                    ))}
                  </div>
                </section>
              )}

              {/* ─── Mobile RFQ ──────────────────────────────────── */}
              <div className="xl:hidden bg-white border border-gray-200 rounded-2xl p-5">
                <h3 className="font-semibold text-gray-900 mb-1">Send an Enquiry</h3>
                <p className="text-xs text-gray-500 mb-4">We&apos;ll share your requirement directly with {business.business_name}</p>
                <RFQForm prefillBusiness={business.business_name} city={city} />
              </div>

              {/* ─── Reviews ──────────────────────────────────────── */}
              <section className="bg-white border border-gray-200 rounded-2xl p-5">
                <h2 className="font-display font-bold text-lg text-gray-900 mb-4">Reviews</h2>

                {businessReviews.length > 0 ? (
                  <div className="space-y-4">
                    {businessReviews.map((review) => (
                      <div key={review.id} className="border-t border-gray-100 pt-4 first:border-0 first:pt-0">
                        <div className="flex items-center justify-between mb-1">
                          <span className="font-semibold text-sm text-gray-900">
                            {review.reviewer_name ?? 'Verified Buyer'}
                          </span>
                          <span className="flex items-center gap-1 text-xs font-bold text-amber-700 bg-amber-50 px-2 py-0.5 rounded-full">
                            <Star className="w-3 h-3 fill-amber-500 text-amber-500" />
                            {review.rating.toFixed(1)}
                          </span>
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
                ) : (
                  <p className="text-sm text-gray-500">No reviews yet.</p>
                )}
              </section>
            </div>

            {/* ─── Right sidebar ───────────────────────────────────── */}
            <aside className="w-72 shrink-0 hidden xl:block">
              <div className="sticky top-20 space-y-4">

                {/* CTA card */}
                <div className="bg-white border border-gray-200 rounded-2xl p-5">
                  <h3 className="font-semibold text-gray-900 text-sm mb-3">Contact Supplier</h3>
                  <div className="space-y-2">
                    {waUrl && (
                      <a href={waUrl} target="_blank" rel="noopener noreferrer"
                        className="w-full flex items-center justify-center gap-2 bg-[#25D366] hover:bg-[#20BD5C] text-white font-semibold text-sm py-3 rounded-xl transition-colors"
                      >
                        <MessageCircle className="w-4 h-4" /> WhatsApp
                      </a>
                    )}
                    {callUrl && (
                      <a href={callUrl}
                        className="w-full flex items-center justify-center gap-2 border border-gray-300 hover:border-teal-400 text-gray-800 font-semibold text-sm py-3 rounded-xl transition-colors"
                      >
                        <Phone className="w-4 h-4" /> Call Now
                      </a>
                    )}
                  </div>
                </div>

                {/* RFQ form */}
                <div className="bg-white border border-gray-200 rounded-2xl p-5">
                  <h3 className="font-semibold text-gray-900 text-sm mb-1">Send Enquiry</h3>
                  <p className="text-xs text-gray-500 mb-4">Get a custom quote from {business.business_name}</p>
                  <RFQForm prefillBusiness={business.business_name} city={city} compact />
                </div>

                {/* Trust badges */}
                <div className="bg-white border border-gray-200 rounded-2xl p-4">
                  <h3 className="font-semibold text-gray-900 text-sm mb-3">Oakkart Verified</h3>
                  <div className="space-y-2.5">
                    {[
                      { icon: ShieldCheck, label: 'Background Checked', color: 'text-green-600' },
                      { icon: CheckCircle, label: 'GST Verified', color: 'text-teal-600' },
                      { icon: Star, label: 'Rated by Buyers', color: 'text-amber-500' },
                      { icon: Clock, label: 'Quick Response', color: 'text-blue-600' },
                    ].map(({ icon: Icon, label, color }) => (
                      <div key={label} className="flex items-center gap-2.5">
                        <Icon className={`w-4 h-4 shrink-0 ${color}`} />
                        <span className="text-sm text-gray-700">{label}</span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </aside>
          </div>
        </div>
      </main>
    </>
  )
}
