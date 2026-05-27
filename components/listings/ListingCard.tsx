'use client'

import { useState } from 'react'
import Image from 'next/image'
import Link from 'next/link'
import { MapPin, Heart, MessageCircle, CheckCircle, ImageIcon, Star } from 'lucide-react'
import toast from 'react-hot-toast'
import { cn } from '@/lib/utils/cn'
import { formatPrice } from '@/lib/utils/formatPrice'
import { timeAgo } from '@/lib/utils/formatDate'
import { buildListingWhatsAppUrl } from '@/lib/utils/buildWhatsAppUrl'
import { createClient } from '@/lib/supabase/client'

// Accepts both base Listing and enriched ListingBrowse (seller_profiles optional)
export interface ListingCardData {
  id: string
  title: string
  slug: string
  price: number | null
  is_negotiable: boolean
  is_free: boolean
  photos: string[]
  city: string
  area: string | null
  category: string
  condition: 'new' | 'like_new' | 'good' | 'fair' | null
  is_featured: boolean
  featured_until?: string | null
  views_count: number
  published_at: string | null
  created_at: string
  whatsapp?: string | null
  seller_id?: string
  seller_profiles?: {
    display_name: string | null
    rating: number | null
    review_count?: number
    is_top_seller?: boolean
    subscription_tier?: 'free' | 'basic' | 'pro'
  } | null
}

interface ListingCardProps {
  listing: ListingCardData
  compact?: boolean
  className?: string
}

export default function ListingCard({ listing, compact, className }: ListingCardProps) {
  const href = `/listing/${listing.slug || listing.id}`
  const photo = listing.photos?.[0] ?? null
  const photoCount = listing.photos?.length ?? 0

  const waUrl = listing.whatsapp
    ? buildListingWhatsAppUrl(listing.whatsapp, listing.title)
    : null

  const seller = listing.seller_profiles
  const isPaidSeller = seller?.subscription_tier && seller.subscription_tier !== 'free'
  const displayDate = listing.published_at ? timeAgo(listing.published_at) : timeAgo(listing.created_at)
  const isFeaturedActive =
    listing.is_featured &&
    (!listing.featured_until || new Date(listing.featured_until) > new Date())

  const [isSaved, setIsSaved] = useState(false)

  const handleWhatsAppClick = (e: React.MouseEvent<HTMLAnchorElement>) => {
    e.stopPropagation()
    // Fire and forget — never delay the WhatsApp window opening
    try {
      const supabase = createClient()
      void (supabase as any).rpc('increment_whatsapp_clicks', { listing_id: listing.id })
    } catch {
      // Silent
    }
  }

  const handleSave = async (e: React.MouseEvent) => {
    e.preventDefault()
    e.stopPropagation()

    const supabase = createClient()
    const {
      data: { user },
    } = await supabase.auth.getUser()

    if (!user) {
      toast('Login to save listings', { icon: '🔒' })
      return
    }

    try {
      if (isSaved) {
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        const { error } = await (supabase as any)
          .from('saved_listings')
          .delete()
          .eq('user_id', user.id)
          .eq('listing_id', listing.id)
        if (error) throw error
        setIsSaved(false)
        toast.success('Removed from saved')
      } else {
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        const { error } = await (supabase as any).from('saved_listings').insert({
          user_id: user.id,
          listing_id: listing.id,
        })
        if (error) throw error
        setIsSaved(true)
        toast.success('Saved to wishlist')
      }
    } catch {
      toast.error('Failed to save. Try again.')
    }
  }

  return (
    <Link href={href} className={cn('group block', className)}>
      <article
        className={cn(
          'bg-white rounded-xl border overflow-hidden transition-all duration-200',
          'hover:shadow-md hover:-translate-y-0.5 cursor-pointer',
          isFeaturedActive
            ? 'border-amber-300 shadow-[0_0_0_1px_rgba(245,158,11,0.2)]'
            : 'border-gray-200'
        )}
      >
        {/* Photo */}
        <div className="relative aspect-[4/3] bg-gray-100 overflow-hidden">
          {photo ? (
            <Image
              src={photo}
              alt={listing.title}
              fill
              sizes={
                compact
                  ? '176px'
                  : '(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 25vw'
              }
              className="object-cover group-hover:scale-[1.03] transition-transform duration-300"
            />
          ) : (
            <div className="absolute inset-0 flex items-center justify-center bg-gray-100">
              <ImageIcon className="w-10 h-10 text-gray-300" />
            </div>
          )}

          {/* Featured badge */}
          {isFeaturedActive && (
            <span className="absolute top-2 left-2 bg-amber-500 text-white text-[10px] font-bold px-2 py-0.5 rounded-md z-10">
              ⭐ FEATURED
            </span>
          )}

          {/* Photo count */}
          {photoCount > 1 && (
            <span className="absolute bottom-2 right-2 bg-black/60 text-white text-[10px] px-1.5 py-0.5 rounded-md flex items-center gap-1 z-10">
              <ImageIcon className="w-2.5 h-2.5" />
              {photoCount}
            </span>
          )}

          {/* Save button — appears on hover */}
          <button
            onClick={handleSave}
            aria-label="Save to wishlist"
            className="absolute top-2 right-2 w-7 h-7 bg-white/90 backdrop-blur-sm rounded-full flex items-center justify-center hover:bg-white transition-colors opacity-0 group-hover:opacity-100 z-10"
          >
            <Heart
              className={cn(
                'w-3.5 h-3.5 transition-colors',
                isSaved ? 'fill-red-500 text-red-500' : 'text-gray-500'
              )}
            />
          </button>

          {/* WhatsApp hover bar */}
          {waUrl && (
            <div className="absolute bottom-0 left-0 right-0 translate-y-full group-hover:translate-y-0 transition-transform duration-200 z-10">
              <a
                href={waUrl}
                target="_blank"
                rel="noopener noreferrer"
                onClick={handleWhatsAppClick}
                className="flex items-center justify-center gap-1.5 bg-[#25D366] hover:bg-[#20BD5C] text-white text-xs font-semibold py-2.5 w-full transition-colors"
              >
                <MessageCircle className="w-3.5 h-3.5" />
                WhatsApp Seller
              </a>
            </div>
          )}
        </div>

        {/* Content */}
        <div className={cn('p-3', compact && 'p-2')}>
          {/* Price */}
          <p className="font-mono font-bold text-base text-gray-900 leading-none">
            {listing.is_free ? (
              <span className="text-primary">FREE</span>
            ) : listing.price ? (
              <>
                {formatPrice(listing.price)}
                {listing.is_negotiable && (
                  <span className="font-body font-normal text-xs text-gray-500 ml-1">(Nego)</span>
                )}
              </>
            ) : (
              <span className="text-gray-400 text-sm">Price not listed</span>
            )}
          </p>

          {/* Title */}
          <h3 className="font-medium text-sm text-gray-800 mt-1 line-clamp-2 leading-snug">
            {listing.title}
          </h3>

          {!compact && (
            <>
              {/* Location + time */}
              <div className="flex items-center justify-between mt-2">
                <p className="text-xs text-gray-500 flex items-center gap-1 truncate">
                  <MapPin className="w-3 h-3 shrink-0" />
                  {listing.area ?? listing.city}
                </p>
                <span className="text-xs text-gray-400 shrink-0 ml-2">{displayDate}</span>
              </div>

              {/* Seller name + rating */}
              <div className="flex items-center justify-between mt-2">
                <div className="flex flex-col min-w-0">
                  {seller?.display_name && listing.seller_id ? (
                    <Link
                      href={`/seller/${listing.seller_id}`}
                      onClick={(e) => e.stopPropagation()}
                      className="text-xs text-primary hover:underline font-medium truncate"
                    >
                      {seller.display_name}
                    </Link>
                  ) : (
                    isPaidSeller ? (
                      <span className="text-xs text-emerald-700 font-medium flex items-center gap-1">
                        <CheckCircle className="w-3 h-3 text-emerald-500" />
                        Verified
                      </span>
                    ) : (
                      <span className="text-xs text-gray-400 truncate">{listing.category}</span>
                    )
                  )}
                  {(seller?.rating ?? 0) > 0 && (
                    <div className="flex items-center gap-1 mt-0.5">
                      <Star className="w-3 h-3 fill-amber-400 text-amber-400 shrink-0" />
                      <span className="text-xs font-medium text-gray-700">
                        {(seller!.rating as number).toFixed(1)}
                      </span>
                      {(seller?.review_count ?? 0) > 0 && (
                        <span className="text-xs text-gray-400">
                          ({seller!.review_count})
                        </span>
                      )}
                    </div>
                  )}
                </div>
                {listing.views_count > 20 && (
                  <span className="text-xs text-orange-500 font-medium flex items-center gap-1 shrink-0">
                    🔥 {listing.views_count}
                  </span>
                )}
              </div>
            </>
          )}
        </div>
      </article>
    </Link>
  )
}

// Skeleton loader for listing card
export function ListingCardSkeleton({ compact }: { compact?: boolean }) {
  return (
    <div className="bg-white rounded-xl border border-gray-200 overflow-hidden animate-pulse">
      <div className="aspect-[4/3] bg-gray-200" />
      <div className={cn('p-3 space-y-2', compact && 'p-2')}>
        <div className="h-4 bg-gray-200 rounded w-1/2" />
        <div className="h-3 bg-gray-200 rounded w-3/4" />
        <div className="h-3 bg-gray-200 rounded w-3/4" />
        {!compact && <div className="h-3 bg-gray-200 rounded w-1/3" />}
      </div>
    </div>
  )
}
