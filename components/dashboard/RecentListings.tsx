import Image from 'next/image'
import Link from 'next/link'
import { Package, Eye, ImageIcon } from 'lucide-react'
import { formatPrice } from '@/lib/utils/formatPrice'
import { timeAgo } from '@/lib/utils/formatDate'
import ListingStatusBadge from './ListingStatusBadge'
import ListingActionsMenu from './ListingActionsMenu'

export interface RecentListingData {
  id: string
  title: string
  slug: string
  photos: string[] | null
  price: number | null
  is_free: boolean
  status: string
  views_count: number
  created_at: string
}

interface RecentListingsProps {
  listings: RecentListingData[]
}

export default function RecentListings({ listings }: RecentListingsProps) {
  return (
    <div className="bg-white rounded-2xl border border-gray-200">
      <div className="flex items-center justify-between px-5 py-4 border-b border-gray-100">
        <h2 className="font-display font-semibold text-base text-gray-900">Recent Listings</h2>
        <Link href="/dashboard/listings" className="text-sm text-primary font-medium hover:underline">
          View All →
        </Link>
      </div>

      {listings.length === 0 ? (
        <div className="text-center py-12">
          <Package className="w-10 h-10 text-gray-300 mx-auto mb-3" />
          <p className="font-medium text-gray-600 text-sm">No listings yet</p>
          <Link
            href="/post"
            className="inline-block mt-3 bg-primary text-white text-sm font-semibold px-5 py-2 rounded-xl"
          >
            Post Your First Listing
          </Link>
        </div>
      ) : (
        <div className="divide-y divide-gray-100">
          {listings.map((listing) => (
            <div key={listing.id} className="flex items-center gap-4 px-5 py-4">
              {/* Thumbnail */}
              <div className="w-12 h-12 rounded-xl bg-gray-100 overflow-hidden shrink-0">
                {listing.photos?.[0] ? (
                  <Image
                    src={listing.photos[0]}
                    alt={listing.title}
                    width={48}
                    height={48}
                    className="object-cover w-full h-full"
                  />
                ) : (
                  <div className="w-full h-full flex items-center justify-center">
                    <ImageIcon className="w-5 h-5 text-gray-400" />
                  </div>
                )}
              </div>

              {/* Info */}
              <div className="flex-1 min-w-0">
                <p className="font-medium text-sm text-gray-900 truncate">{listing.title}</p>
                <div className="flex items-center gap-2 mt-0.5">
                  <span className="font-mono text-sm font-bold text-gray-700">
                    {listing.is_free ? 'FREE' : formatPrice(listing.price ?? 0)}
                  </span>
                  <ListingStatusBadge status={listing.status} />
                </div>
              </div>

              {/* Stats */}
              <div className="text-right shrink-0">
                <p className="text-xs text-gray-500 flex items-center gap-1 justify-end">
                  <Eye className="w-3 h-3" />
                  {listing.views_count || 0} views
                </p>
                <p className="text-xs text-gray-400 mt-0.5">{timeAgo(listing.created_at)}</p>
              </div>

              {/* Actions */}
              <ListingActionsMenu
                listing={{
                  id: listing.id,
                  title: listing.title,
                  slug: listing.slug,
                  status: listing.status,
                }}
              />
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
