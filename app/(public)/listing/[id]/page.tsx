import { notFound } from 'next/navigation'
import Link from 'next/link'
import dynamic from 'next/dynamic'
import { MapPin, Clock, Eye, MessageCircle, CheckCircle } from 'lucide-react'
import { createClient } from '@/lib/supabase/server'
import type { ListingDetail, TrustScoreData } from '@/lib/types'
import type { ListingCardData } from '@/components/listings/ListingCard'
import { formatPrice } from '@/lib/utils/formatPrice'
import { timeAgo } from '@/lib/utils/formatDate'
import { buildListingWhatsAppUrl } from '@/lib/utils/buildWhatsAppUrl'
import Breadcrumb from '@/components/ui/Breadcrumb'
import PhotoGallery from '@/components/listings/PhotoGallery'
import SellerCard from '@/components/sellers/SellerCard'
import ListingCard from '@/components/listings/ListingCard'
import ViewCountIncrementor from '@/components/listings/ViewCountIncrementor'
import ReportModal from '@/components/listings/ReportModal'

export const revalidate = 1800

const CONDITION_LABELS: Record<string, string> = {
  new: 'New',
  like_new: 'Like New',
  good: 'Good',
  fair: 'Fair',
}

const CONDITION_COLORS: Record<string, string> = {
  new: 'bg-green-100 text-green-700',
  like_new: 'bg-blue-100 text-blue-700',
  good: 'bg-gray-100 text-gray-600',
  fair: 'bg-orange-100 text-orange-700',
}

// Dynamic fields spec per category
const CATEGORY_SPECS: Record<string, Array<{ key: string; label: string }>> = {
  'furniture-home': [
    { key: 'type', label: 'Type' },
    { key: 'material', label: 'Material' },
    { key: 'condition', label: 'Condition' },
    { key: 'age_years', label: 'Age' },
  ],
  'electronics-appliances': [
    { key: 'brand', label: 'Brand' },
    { key: 'model', label: 'Model' },
    { key: 'age_years', label: 'Age' },
    { key: 'warranty', label: 'Warranty' },
    { key: 'working', label: 'Working' },
  ],
  vehicles: [
    { key: 'make', label: 'Make' },
    { key: 'model', label: 'Model' },
    { key: 'year', label: 'Year' },
    { key: 'km_driven', label: 'KMs Driven' },
    { key: 'fuel', label: 'Fuel Type' },
    { key: 'transmission', label: 'Transmission' },
  ],
  property: [
    { key: 'type', label: 'Property Type' },
    { key: 'bhk', label: 'BHK' },
    { key: 'floor', label: 'Floor' },
    { key: 'area_sqft', label: 'Area (sqft)' },
    { key: 'furnishing', label: 'Furnishing' },
    { key: 'bachelors', label: 'Bachelors OK' },
    { key: 'parking', label: 'Parking' },
  ],
  'books-education': [
    { key: 'subject', label: 'Subject' },
    { key: 'author', label: 'Author' },
    { key: 'edition', label: 'Edition' },
  ],
}

async function getListing(idOrSlug: string): Promise<ListingDetail | null> {
  const supabase = await createClient()

  // Support both /listing/[id] and /listing/[slug-id] patterns
  const id = idOrSlug.split('-').pop() ?? idOrSlug

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const { data, error } = await (supabase as any)
    .from('listings')
    .select(`
      id, title, slug, seller_id, description, category, subcategory,
      condition, price, is_negotiable, is_free,
      photos, city, area, whatsapp, dynamic_fields,
      status, is_featured, featured_until,
      views_count, published_at, created_at
    `)
    .eq('id', id)
    .eq('status', 'active')
    .single()

  if (error || !data) return null

  // Fetch seller profile separately — seller_profiles.user_id → users.id is a valid FK PostgREST can resolve,
  // but listings.seller_id → seller_profiles has no direct FK so embedded join fails.
  // RLS fix: read is_verified from seller_profiles column (not users join which RLS blocks publicly).
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const { data: sellerData } = await (supabase as any)
    .from('seller_profiles')
    .select(`
      id, user_id, display_name, rating, review_count,
      total_listings, member_since, subscription_tier,
      response_rate, is_verified, is_community_verified, is_top_seller,
      users ( whatsapp, avatar_url, name )
    `)
    .eq('user_id', data.seller_id)
    .maybeSingle()

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const { data: trustData } = await (supabase as any)
    .from('trust_scores')
    .select('phone_verified, whatsapp_verified, community_verified, gst_verified, id_verified')
    .eq('user_id', data.seller_id)
    .maybeSingle()

  return {
    ...(data as unknown as Omit<ListingDetail, 'seller_profiles'>),
    seller_profiles: sellerData as ListingDetail['seller_profiles'] ?? null,
    trust_scores: trustData ?? null,
  }
}

async function getRelated(category: string, city: string, excludeId: string) {
  const supabase = await createClient()
  const { data } = await supabase
    .from('listings')
    .select(`id, title, slug, seller_id, price, is_negotiable, is_free,
             photos, city, area, category, condition, is_featured,
             views_count, published_at, created_at, whatsapp`)
    .eq('status', 'active')
    .eq('category', category)
    .eq('city', city)
    .neq('id', excludeId)
    .limit(8)

  return (data ?? []) as unknown as ListingCardData[]
}

// sellerId here is users.id (listings.seller_id), not seller_profiles.id
async function getMoreFromSeller(sellerId: string, excludeId: string) {
  const supabase = await createClient()
  const { data } = await supabase
    .from('listings')
    .select(`id, title, slug, seller_id, price, is_negotiable, is_free,
             photos, city, area, category, condition, is_featured,
             views_count, published_at, created_at, whatsapp`)
    .eq('status', 'active')
    .eq('seller_id', sellerId)
    .neq('id', excludeId)
    .limit(6)

  return (data ?? []) as unknown as ListingCardData[]
}

export async function generateMetadata({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params
  const listing = await getListing(id)
  if (!listing) return {}

  return {
    title: `${listing.title} for Sale in ${listing.area ?? listing.city}, ${listing.city} | Oakkart`,
    description: `${listing.title} available in ${listing.area ?? listing.city}, ${listing.city}. Price: ${listing.price ? formatPrice(listing.price) : 'Contact for price'}. Contact seller directly on WhatsApp. Verified listing on Oakkart.`,
    openGraph: {
      images: listing.photos?.length ? [listing.photos[0]] : [],
      type: 'website' as const,
    },
    alternates: {
      canonical: `https://oakkart.com/listing/${listing.slug}-${listing.id}`,
    },
  }
}

export default async function ListingDetailPage({
  params,
}: {
  params: Promise<{ id: string }>
}) {
  const { id } = await params
  const listing = await getListing(id)
  if (!listing) notFound()

  const seller = listing.seller_profiles
  const trustData: TrustScoreData | null = listing.trust_scores ?? null

  const [similar, moreSeller] = await Promise.all([
    getRelated(listing.category, listing.city, listing.id),
    getMoreFromSeller(listing.seller_id, listing.id),
  ])

  const phone = listing.whatsapp ?? seller?.users?.whatsapp ?? ''
  const waUrl = phone ? buildListingWhatsAppUrl(phone, listing.title) : null

  // Dynamic specs
  const specsTemplate = CATEGORY_SPECS[listing.category] ?? []
  const dynamicFields = (listing.dynamic_fields as Record<string, string | number | boolean | null>) ?? {}
  const specs = specsTemplate
    .map((s) => ({ label: s.label, value: String(dynamicFields[s.key] ?? '') }))
    .filter((s) => s.value)

  // JSON-LD
  const productLD = {
    '@context': 'https://schema.org',
    '@type': 'Product',
    name: listing.title,
    description: listing.description ?? listing.title,
    image: listing.photos,
    offers: {
      '@type': 'Offer',
      price: listing.price,
      priceCurrency: 'INR',
      availability: 'https://schema.org/InStock',
      seller: { '@type': 'Person', name: seller?.display_name ?? 'Seller' },
    },
  }

  const breadcrumbLD = {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: [
      { '@type': 'ListItem', position: 1, name: 'Home', item: 'https://oakkart.com' },
      { '@type': 'ListItem', position: 2, name: 'Market', item: 'https://oakkart.com/market' },
      { '@type': 'ListItem', position: 3, name: listing.category, item: `https://oakkart.com/market/${listing.category}` },
      { '@type': 'ListItem', position: 4, name: listing.title },
    ],
  }

  // Escape forward-slash sequences that can prematurely close a <script> tag in HTML
  const safeJsonLd = (obj: unknown) =>
    JSON.stringify(obj)
      .replace(/</g, '\\u003c')
      .replace(/>/g, '\\u003e')
      .replace(/&/g, '\\u0026')

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: safeJsonLd(productLD) }} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: safeJsonLd(breadcrumbLD) }} />
      <ViewCountIncrementor listingId={listing.id} />

      <main className="max-w-7xl mx-auto px-4 py-6 pb-24 lg:pb-6">
        <Breadcrumb
          items={[
            { label: 'Home', href: '/' },
            { label: 'Market', href: '/market' },
            { label: listing.category, href: `/market/${listing.category}` },
            { label: listing.title },
          ]}
        />

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mt-4">
          {/* LEFT — 2/3 */}
          <div className="lg:col-span-2 space-y-6">
            <PhotoGallery photos={listing.photos ?? []} title={listing.title} />

            {/* Info block */}
            <div>
              {/* Pills */}
              <div className="flex flex-wrap gap-2 mb-3">
                <span className="bg-gray-100 text-gray-700 text-xs font-medium px-2.5 py-1 rounded-full">
                  {listing.category}
                </span>
                {listing.condition && (
                  <span className={`text-xs font-medium px-2.5 py-1 rounded-full ${CONDITION_COLORS[listing.condition] ?? 'bg-gray-100 text-gray-600'}`}>
                    {CONDITION_LABELS[listing.condition]}
                  </span>
                )}
              </div>

              <h1 className="font-display font-bold text-xl md:text-2xl text-gray-900 leading-snug">
                {listing.title}
              </h1>

              {/* Price */}
              <div className="flex items-center flex-wrap gap-3 mt-3">
                {listing.is_free ? (
                  <span className="font-mono font-bold text-3xl text-primary">FREE</span>
                ) : listing.price ? (
                  <span className="font-mono font-bold text-3xl text-gray-900">
                    {formatPrice(listing.price)}
                  </span>
                ) : null}

                {listing.is_negotiable && (
                  <span className="bg-green-50 text-green-700 border border-green-200 text-xs font-semibold px-2.5 py-1 rounded-full">
                    Negotiable
                  </span>
                )}
              </div>

              {/* Meta */}
              <div className="flex flex-wrap items-center gap-4 mt-3 text-sm text-gray-500">
                <span className="flex items-center gap-1">
                  <MapPin className="w-4 h-4" />
                  {listing.area ? `${listing.area}, ${listing.city}` : listing.city}
                </span>
                <span className="flex items-center gap-1">
                  <Clock className="w-4 h-4" />
                  {listing.published_at ? timeAgo(listing.published_at) : timeAgo(listing.created_at)}
                </span>
                <span className="flex items-center gap-1">
                  <Eye className="w-4 h-4" />
                  {listing.views_count} views
                </span>
              </div>
            </div>

            {/* Seller card — mobile (shows here instead of sidebar) */}
            {seller && (
              <div className="lg:hidden">
                <SellerCard seller={seller} listingTitle={listing.title} trust={trustData} />
              </div>
            )}

            {/* Specs */}
            {specs.length > 0 && (
              <div className="bg-gray-50 rounded-xl p-4">
                <h2 className="font-semibold text-sm text-gray-900 mb-3">Details</h2>
                <div className="grid grid-cols-2 gap-y-3">
                  {specs.map((spec) => (
                    <div key={spec.label} className="contents">
                      <span className="text-sm text-gray-500">{spec.label}</span>
                      <span className="text-sm font-medium text-gray-900">{spec.value}</span>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Description */}
            {listing.description && (
              <div>
                <h2 className="font-semibold text-base text-gray-900 mb-2">Description</h2>
                <p className="text-sm text-gray-600 leading-relaxed whitespace-pre-line">
                  {listing.description}
                </p>
              </div>
            )}

            {/* More from seller */}
            {moreSeller.length > 0 && (
              <section>
                <div className="flex items-center justify-between mb-4">
                  <h2 className="font-display font-semibold text-base text-gray-900">
                    More from this Seller
                  </h2>
                  <Link
                    href={seller ? `/seller/${seller.user_id ?? seller.id}` : '/market'}
                    className="text-sm text-primary font-medium hover:underline"
                  >
                    View All →
                  </Link>
                </div>
                <div className="flex gap-3 overflow-x-auto scrollbar-hide pb-2">
                  {moreSeller.map((item) => (
                    <div key={item.id} className="w-44 shrink-0">
                      <ListingCard listing={item} compact />
                    </div>
                  ))}
                </div>
              </section>
            )}

            {/* Similar listings */}
            {similar.length > 0 && (
              <section>
                <div className="flex items-center justify-between mb-4">
                  <h2 className="font-display font-semibold text-base text-gray-900">
                    Similar Listings
                  </h2>
                  <Link
                    href={`/market/${listing.category}`}
                    className="text-sm text-primary font-medium hover:underline"
                  >
                    View All →
                  </Link>
                </div>
                <div className="flex gap-3 overflow-x-auto scrollbar-hide pb-2">
                  {similar.map((item) => (
                    <div key={item.id} className="w-44 shrink-0">
                      <ListingCard listing={item} compact />
                    </div>
                  ))}
                </div>
              </section>
            )}

            {/* Report + ID */}
            <div className="mt-6 pt-4 border-t border-gray-100 flex items-center justify-between">
              <span className="text-xs text-gray-400">
                Listing ID: #OAK-{listing.id.slice(-8).toUpperCase()}
              </span>
              <ReportModal listingId={listing.id} />
            </div>
          </div>

          {/* RIGHT sidebar — desktop only */}
          <div className="hidden lg:block lg:col-span-1">
            {seller && <SellerCard seller={seller} listingTitle={listing.title} trust={trustData} />}
          </div>
        </div>
      </main>

      {/* Mobile sticky bottom bar */}
      <div className="fixed bottom-0 left-0 right-0 bg-white border-t border-gray-200 shadow-[0_-4px_12px_rgba(0,0,0,0.08)] p-3 flex items-center gap-3 lg:hidden z-50">
        <div className="flex-1">
          {listing.is_free ? (
            <p className="font-mono font-bold text-lg text-primary leading-none">FREE</p>
          ) : listing.price ? (
            <>
              <p className="font-mono font-bold text-lg text-gray-900 leading-none">
                {formatPrice(listing.price)}
              </p>
              {listing.is_negotiable && (
                <p className="text-xs text-gray-500">Negotiable</p>
              )}
            </>
          ) : null}
        </div>
        {waUrl ? (
          <a
            href={waUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center gap-2 bg-[#25D366] hover:bg-[#20BD5C] text-white font-bold text-sm px-6 py-3 rounded-xl transition-colors"
          >
            <MessageCircle className="w-4 h-4" />
            WhatsApp Seller
          </a>
        ) : (
          <button className="flex items-center gap-2 bg-primary text-white font-bold text-sm px-6 py-3 rounded-xl">
            <CheckCircle className="w-4 h-4" />
            Contact Seller
          </button>
        )}
      </div>
    </>
  )
}
