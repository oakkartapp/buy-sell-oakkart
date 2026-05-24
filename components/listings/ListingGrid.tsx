'use client'

import { Fragment, useState } from 'react'
import Link from 'next/link'
import { useRouter, useSearchParams } from 'next/navigation'
import { ChevronLeft, ChevronRight, Loader2, Package } from 'lucide-react'
import { cn } from '@/lib/utils/cn'
import ListingCard, { ListingCardSkeleton, type ListingCardData } from './ListingCard'
import InlineLeadForm from '@/components/leads/InlineLeadForm'

const PAGE_SIZE = 24

interface ListingGridProps {
  initialListings: ListingCardData[]
  total: number
  view?: 'grid' | 'list'
  onLoadMore?: (page: number) => Promise<ListingCardData[]>
  className?: string
}

export default function ListingGrid({
  initialListings,
  total,
  view = 'grid',
  onLoadMore,
  className,
}: ListingGridProps) {
  const router = useRouter()
  const searchParams = useSearchParams()
  const currentPage = Number(searchParams.get('page') ?? 1)
  const totalPages = Math.ceil(total / PAGE_SIZE)
  const startItem = (currentPage - 1) * PAGE_SIZE + 1
  const endItem = Math.min(currentPage * PAGE_SIZE, total)

  const [listings, setListings] = useState<ListingCardData[]>(initialListings)
  const [loading, setLoading] = useState(false)
  const [clientPage, setClientPage] = useState(1)

  const loadMore = async () => {
    if (!onLoadMore || loading) return
    setLoading(true)
    try {
      const next = await onLoadMore(clientPage + 1)
      setListings((prev) => [...prev, ...next])
      setClientPage((p) => p + 1)
    } finally {
      setLoading(false)
    }
  }

  const goToPage = (n: number) => {
    const params = new URLSearchParams(searchParams.toString())
    if (n <= 1) params.delete('page')
    else params.set('page', String(n))
    router.push(`?${params.toString()}`, { scroll: true })
  }

  if (!listings.length) {
    return (
      <div className="col-span-full text-center py-16">
        <div className="w-16 h-16 bg-gray-100 rounded-2xl flex items-center justify-center mx-auto mb-4">
          <Package className="w-8 h-8 text-gray-400" />
        </div>
        <h3 className="font-semibold text-gray-900 mb-2">No listings found</h3>
        <p className="text-sm text-gray-500 mb-6 max-w-sm mx-auto">
          Try adjusting your filters or be the first to post in this category
        </p>
        <div className="flex gap-3 justify-center">
          <Link
            href="/market"
            className="border border-gray-300 text-gray-700 font-medium text-sm px-5 py-2.5 rounded-xl hover:border-gray-400 transition-colors"
          >
            Clear Filters
          </Link>
          <Link
            href="/dashboard/post"
            className="bg-primary text-white font-semibold text-sm px-5 py-2.5 rounded-xl hover:bg-primary/90 transition-colors"
          >
            Post a Listing
          </Link>
        </div>
      </div>
    )
  }

  const gridClass =
    view === 'grid'
      ? 'grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-3 xl:grid-cols-4 gap-3'
      : 'grid grid-cols-1 gap-3'

  return (
    <div className={className}>
      <div className={cn(gridClass)}>
        {listings.map((listing, index) => (
          <Fragment key={listing.id}>
            <ListingCard
              listing={listing}
              className={view === 'list' ? 'col-span-1' : ''}
            />
            {/* Inline lead form every 8 listings */}
            {(index + 1) % 8 === 0 && (index + 1) < listings.length && (
              <div className="col-span-full">
                <InlineLeadForm />
              </div>
            )}
          </Fragment>
        ))}
      </div>

      {/* Pagination footer */}
      <div className="text-center mt-8 pb-8">
        <p className="text-sm text-gray-500 mb-4">
          Showing{' '}
          <span className="font-semibold text-gray-900">
            {startItem.toLocaleString('en-IN')}–{endItem.toLocaleString('en-IN')}
          </span>{' '}
          of{' '}
          <span className="font-semibold text-gray-900">{total.toLocaleString('en-IN')}</span>{' '}
          listings
        </p>

        {/* Client-side load more — used when onLoadMore is wired up */}
        {onLoadMore && listings.length < total && (
          <button
            onClick={loadMore}
            disabled={loading}
            className="border border-gray-300 hover:border-primary hover:text-primary text-gray-700 font-semibold text-sm px-8 py-3 rounded-xl transition-all"
          >
            {loading ? (
              <span className="flex items-center gap-2">
                <Loader2 className="w-4 h-4 animate-spin" />
                Loading...
              </span>
            ) : (
              `Show More (${(total - listings.length).toLocaleString('en-IN')} remaining)`
            )}
          </button>
        )}

        {/* URL-based pagination — used on browse/category pages */}
        {!onLoadMore && totalPages > 1 && (
          <div className="flex items-center justify-center gap-2">
            <button
              onClick={() => goToPage(currentPage - 1)}
              disabled={currentPage <= 1}
              className="flex items-center gap-1 px-4 py-2 border border-gray-300 rounded-xl text-sm font-medium text-gray-700 hover:border-primary hover:text-primary disabled:opacity-40 disabled:cursor-not-allowed transition-all"
            >
              <ChevronLeft className="w-4 h-4" />
              Prev
            </button>
            <span className="text-sm text-gray-500 px-3">
              Page {currentPage} of {totalPages}
            </span>
            <button
              onClick={() => goToPage(currentPage + 1)}
              disabled={currentPage >= totalPages}
              className="flex items-center gap-1 px-4 py-2 border border-gray-300 rounded-xl text-sm font-medium text-gray-700 hover:border-primary hover:text-primary disabled:opacity-40 disabled:cursor-not-allowed transition-all"
            >
              Next
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        )}
      </div>
    </div>
  )
}

export function ListingGridSkeleton({ count = 8 }: { count?: number }) {
  return (
    <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-3 xl:grid-cols-4 gap-3">
      {Array.from({ length: count }).map((_, i) => (
        <ListingCardSkeleton key={i} />
      ))}
    </div>
  )
}
