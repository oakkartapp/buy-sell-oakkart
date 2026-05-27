import { notFound } from 'next/navigation'
import Link from 'next/link'
import { MapPin, Calendar, MessageCircle, Star, ArrowRight } from 'lucide-react'
import { createClient } from '@/lib/supabase/server'
import { cn } from '@/lib/utils/cn'
import { formatMemberSince, timeAgo } from '@/lib/utils/formatDate'
import { buildWhatsAppUrl } from '@/lib/utils/buildWhatsAppUrl'
import Avatar from '@/components/ui/Avatar'
import RatingStars from '@/components/ui/RatingStars'
import type { ListingCardData } from '@/components/listings/ListingCard'
import ListingCard from '@/components/listings/ListingCard'
import { TrustBadges } from '@/components/trust/TrustBadges'
import TopSellerBadge from '@/components/trust/TopSellerBadge'
import WriteReviewButton from './WriteReviewButton'

export const revalidate = 1800

interface SellerProfile {
  id: string
  user_id: string
  display_name: string | null
  bio: string | null
  rating: number | null
  review_count: number
  total_listings: number
  response_rate: number | null
  member_since: string
  subscription_tier: 'free' | 'basic' | 'pro'
  is_verified: boolean
  is_community_verified: boolean
  is_top_seller: boolean
  users: {
    name: string | null
    city: string | null
    avatar_url: string | null
    whatsapp: string | null
  } | null
}

interface ReviewRow {
  id: string
  reviewer_id: string
  rating: number
  comment: string | null
  is_verified_transaction: boolean
  created_at: string
}

interface TrustScoreData {
  phone_verified: boolean
  whatsapp_verified: boolean
  community_verified: boolean
  gst_verified: boolean
  id_verified: boolean
}

async function getSellerData(userId: string) {
  const supabase = await createClient()

  const [profileResult, trustResult, listingsResult, reviewsResult] = await Promise.all([
    (supabase as any)
      .from('seller_profiles')
      .select(`
        id, user_id, display_name, bio, rating, review_count,
        total_listings, response_rate, member_since,
        subscription_tier, is_verified, is_community_verified, is_top_seller,
        users ( name, city, avatar_url, whatsapp )
      `)
      .eq('user_id', userId)
      .maybeSingle(),

    (supabase as any)
      .from('trust_scores')
      .select('phone_verified, whatsapp_verified, community_verified, gst_verified, id_verified')
      .eq('user_id', userId)
      .maybeSingle(),

    (supabase as any)
      .from('listings')
      .select(`
        id, title, slug, seller_id, price, is_negotiable, is_free,
        photos, city, area, category, condition, is_featured, featured_until,
        views_count, published_at, created_at, whatsapp
      `)
      .eq('seller_id', userId)
      .eq('status', 'active')
      .order('published_at', { ascending: false })
      .limit(6),

    (supabase as any)
      .from('reviews')
      .select('id, reviewer_id, rating, comment, is_verified_transaction, created_at')
      .eq('target_id', userId)
      .eq('target_type', 'seller')
      .order('created_at', { ascending: false })
      .limit(10),
  ])

  return {
    seller: profileResult.data as SellerProfile | null,
    trust: trustResult.data as TrustScoreData | null,
    listings: (listingsResult.data ?? []) as ListingCardData[],
    reviews: (reviewsResult.data ?? []) as ReviewRow[],
  }
}

export async function generateMetadata({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params
  const supabase = await createClient()

  const { data } = await (supabase as any)
    .from('seller_profiles')
    .select('display_name, review_count, rating, total_listings, users ( city )')
    .eq('user_id', id)
    .maybeSingle()

  if (!data) return {}

  const name = data.display_name ?? 'Seller'
  const city = data.users?.city ?? 'India'

  return {
    title: `${name} — Verified Seller in ${city} | Oakkart`,
    description: `${name} is a verified seller on Oakkart with ${data.review_count} reviews and ★${data.rating ?? 'New'} rating. Browse ${data.total_listings} listings in ${city}.`,
    alternates: {
      canonical: `https://oakkart.com/seller/${id}`,
    },
  }
}

export default async function SellerProfilePage({
  params,
}: {
  params: Promise<{ id: string }>
}) {
  const { id } = await params
  const { seller, trust, listings, reviews } = await getSellerData(id)

  if (!seller) notFound()

  const displayName = seller.display_name ?? seller.users?.name ?? 'Seller'
  const waPhone = seller.users?.whatsapp ?? ''
  const waUrl = waPhone
    ? buildWhatsAppUrl(waPhone, `Hi ${displayName}, I found your profile on Oakkart`)
    : null

  const rating = seller.rating ?? 0
  const hasRating = rating > 0 && seller.review_count > 0

  // Rating distribution from loaded reviews (up to 10 — approximation)
  const starCounts = [5, 4, 3, 2, 1].map((star) => ({
    star,
    count: reviews.filter((r) => r.rating === star).length,
  }))

  return (
    <main className="min-h-screen bg-gray-50">
      <div className="max-w-3xl mx-auto px-4 py-6">

        {/* SECTION 1 — HERO CARD */}
        <div className="bg-white rounded-2xl border border-gray-200 p-6 mb-6">
          <div className="flex items-start gap-4">
            <Avatar
              src={seller.users?.avatar_url}
              alt={displayName}
              size="xl"
            />

            <div className="flex-1 min-w-0">
              {/* Name + badge */}
              <div className="flex items-center gap-2 flex-wrap">
                <h1 className="font-display font-bold text-xl text-gray-900">
                  {displayName}
                </h1>
                {seller.is_top_seller && <TopSellerBadge />}
              </div>

              {/* Location + member since */}
              <div className="flex items-center gap-3 mt-1 flex-wrap text-sm text-gray-500">
                {seller.users?.city && (
                  <span className="flex items-center gap-1 capitalize">
                    <MapPin className="w-3.5 h-3.5 shrink-0" />
                    {seller.users.city}
                  </span>
                )}
                <span className="flex items-center gap-1">
                  <Calendar className="w-3.5 h-3.5 shrink-0" />
                  Member since {formatMemberSince(seller.member_since)}
                </span>
              </div>

              {/* Stats row */}
              <div className="flex items-center gap-4 mt-3 flex-wrap">
                {hasRating && (
                  <div className="flex items-center gap-1">
                    <RatingStars rating={rating} size="sm" showCount={false} />
                    <span className="text-sm font-semibold text-gray-900">
                      {rating.toFixed(1)}
                    </span>
                    <span className="text-sm text-gray-500">
                      ({seller.review_count} reviews)
                    </span>
                  </div>
                )}
                <span className="text-sm text-gray-500">
                  {seller.total_listings} listings
                </span>
                {(seller.response_rate ?? 0) > 0 && (
                  <span
                    className={cn(
                      'text-sm font-medium',
                      (seller.response_rate ?? 0) >= 80
                        ? 'text-green-600'
                        : (seller.response_rate ?? 0) >= 50
                        ? 'text-amber-600'
                        : 'text-red-500'
                    )}
                  >
                    {seller.response_rate}% response
                  </span>
                )}
              </div>
            </div>

            {/* WhatsApp CTA */}
            {waUrl && (
              <a
                href={waUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="bg-[#25D366] hover:bg-[#20BD5C] text-white font-semibold text-sm px-4 py-2.5 rounded-xl flex items-center gap-2 shrink-0 transition-colors"
              >
                <MessageCircle className="w-4 h-4" />
                WhatsApp
              </a>
            )}
          </div>

          {/* Trust badges */}
          {trust && (
            <div className="mt-4 pt-4 border-t border-gray-100">
              <TrustBadges
                trust={trust}
                memberSince={seller.member_since}
                responseRate={seller.response_rate}
                size="sm"
              />
            </div>
          )}
        </div>

        {/* SECTION 2 — ACTIVE LISTINGS */}
        <div className="mb-6">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-3">
              <div className="w-1 h-8 bg-amber-500 rounded-full" />
              <h2 className="font-display font-bold text-xl text-gray-900">
                Listings by {displayName}
              </h2>
            </div>
            <Link
              href={`/market?seller=${id}`}
              className="text-sm text-primary font-medium hover:underline flex items-center gap-1"
            >
              View All <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>

          {listings.length > 0 ? (
            <div className="flex gap-3 overflow-x-auto scrollbar-hide pb-2 -mx-4 px-4 sm:mx-0 sm:px-0">
              {listings.map((listing) => (
                <div key={listing.id} className="w-44 shrink-0">
                  <ListingCard listing={listing} compact />
                </div>
              ))}
            </div>
          ) : (
            <div className="bg-white rounded-2xl border border-gray-200 py-10 text-center">
              <p className="text-gray-500 text-sm">No active listings</p>
            </div>
          )}
        </div>

        {/* SECTION 3 — REVIEWS */}
        <div id="reviews">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-3">
              <div className="w-1 h-8 bg-amber-500 rounded-full" />
              <div className="flex items-center gap-2">
                <h2 className="font-display font-bold text-xl text-gray-900">Reviews</h2>
                {seller.review_count > 0 && (
                  <span className="bg-amber-500/10 text-amber-700 border border-amber-500/20 text-xs font-semibold px-2 py-0.5 rounded-full">
                    {seller.review_count}
                  </span>
                )}
              </div>
            </div>
            <WriteReviewButton
              sellerId={id}
              sellerName={displayName}
              hasReviewed={false}
            />
          </div>

          <div className="bg-white rounded-2xl border border-gray-200 p-5">
            {hasRating ? (
              <>
                {/* Rating breakdown */}
                <div className="bg-gray-50 rounded-xl p-4 mb-5">
                  <div className="flex items-center gap-4">
                    <div className="text-center shrink-0">
                      <p className="font-mono font-bold text-4xl text-gray-900">
                        {rating.toFixed(1)}
                      </p>
                      <RatingStars rating={rating} size="md" showCount={false} className="justify-center mt-1" />
                      <p className="text-xs text-gray-500 mt-1">
                        {seller.review_count} reviews
                      </p>
                    </div>

                    <div className="flex-1 space-y-1.5">
                      {starCounts.map(({ star, count }) => {
                        const pct =
                          seller.review_count > 0
                            ? (count / seller.review_count) * 100
                            : 0
                        return (
                          <div key={star} className="flex items-center gap-2">
                            <span className="text-xs text-gray-500 w-3 shrink-0">
                              {star}
                            </span>
                            <Star className="w-3 h-3 text-amber-400 fill-amber-400 shrink-0" />
                            <div className="flex-1 h-2 bg-gray-200 rounded-full overflow-hidden">
                              <div
                                className="h-full bg-amber-400 rounded-full transition-all"
                                style={{ width: `${pct}%` }}
                              />
                            </div>
                            <span className="text-xs text-gray-500 w-4 text-right shrink-0">
                              {count}
                            </span>
                          </div>
                        )
                      })}
                    </div>
                  </div>
                </div>

                {/* Individual reviews */}
                <div className="divide-y divide-gray-100">
                  {reviews.map((review) => (
                    <div key={review.id} className="py-4 first:pt-0 last:pb-0">
                      <div className="flex items-start gap-3">
                        <Avatar alt="Verified Buyer" size="sm" />
                        <div className="flex-1">
                          <div className="flex items-center gap-2 flex-wrap">
                            <RatingStars
                              rating={review.rating}
                              size="sm"
                              showCount={false}
                            />
                            <span className="text-xs text-gray-400">
                              {timeAgo(review.created_at)}
                            </span>
                            {review.is_verified_transaction && (
                              <span className="text-xs text-green-600 font-medium flex items-center gap-1">
                                ✓ Verified
                              </span>
                            )}
                          </div>
                          {review.comment && (
                            <p className="text-sm text-gray-700 mt-1 leading-relaxed">
                              {review.comment}
                            </p>
                          )}
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </>
            ) : (
              <div className="text-center py-8">
                <p className="font-semibold text-gray-700 mb-1">No reviews yet</p>
                <p className="text-sm text-gray-500">
                  Be the first to review this seller
                </p>
              </div>
            )}
          </div>
        </div>

      </div>
    </main>
  )
}
