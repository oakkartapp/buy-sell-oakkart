'use client'

import { useState } from 'react'
import Image from 'next/image'
import { Eye, ImageIcon } from 'lucide-react'
import { cn } from '@/lib/utils/cn'
import { formatPrice } from '@/lib/utils/formatPrice'
import { timeAgo } from '@/lib/utils/formatDate'
import ListingStatusBadge from './ListingStatusBadge'
import ListingActionsMenu from './ListingActionsMenu'

export interface FullListingData {
  id: string
  title: string
  slug: string
  photos: string[] | null
  price: number | null
  is_free: boolean
  category: string
  city: string
  area: string | null
  status: string
  views_count: number
  published_at: string | null
  created_at: string
  featured_until: string | null
}

type TabKey = 'All' | 'Active' | 'Pending' | 'Sold' | 'Expired' | 'Rejected'

const TABS: TabKey[] = ['All', 'Active', 'Pending', 'Sold', 'Expired', 'Rejected']

const STATUS_MAP: Record<TabKey, string | null> = {
  All: null,
  Active: 'active',
  Pending: 'pending',
  Sold: 'sold',
  Expired: 'expired',
  Rejected: 'rejected',
}

interface ListingsFilterTabsProps {
  listings: FullListingData[]
}

export default function ListingsFilterTabs({ listings }: ListingsFilterTabsProps) {
  const [activeTab, setActiveTab] = useState<TabKey>('All')

  const filtered =
    STATUS_MAP[activeTab] === null
      ? listings
      : listings.filter((l) => l.status === STATUS_MAP[activeTab])

  const countFor = (tab: TabKey) => {
    if (STATUS_MAP[tab] === null) return listings.length
    return listings.filter((l) => l.status === STATUS_MAP[tab]).length
  }

  return (
    <div>
      {/* Tabs */}
      <div className="flex gap-1 overflow-x-auto pb-1 mb-5">
        {TABS.map((tab) => (
          <button
            key={tab}
            onClick={() => setActiveTab(tab)}
            className={cn(
              'px-3 py-1.5 rounded-lg text-sm font-medium whitespace-nowrap transition-colors',
              activeTab === tab
                ? 'bg-primary text-white'
                : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
            )}
          >
            {tab}
            <span className="ml-1.5 text-xs opacity-75">({countFor(tab)})</span>
          </button>
        ))}
      </div>

      {filtered.length === 0 ? (
        <div className="bg-white rounded-2xl border border-gray-200 text-center py-14">
          <p className="text-gray-500 text-sm">No {activeTab.toLowerCase()} listings</p>
        </div>
      ) : (
        <>
          {/* Desktop table */}
          <div className="bg-white rounded-2xl border border-gray-200 overflow-hidden hidden md:block">
            <div className="grid grid-cols-12 gap-4 px-5 py-3 bg-gray-50 border-b border-gray-200 text-xs font-semibold text-gray-500 uppercase tracking-wide">
              <div className="col-span-5">Listing</div>
              <div className="col-span-2 text-center">Price</div>
              <div className="col-span-2 text-center">Views</div>
              <div className="col-span-1 text-center">Status</div>
              <div className="col-span-2 text-right">Actions</div>
            </div>

            <div className="divide-y divide-gray-100">
              {filtered.map((listing) => (
                <div
                  key={listing.id}
                  className="grid grid-cols-12 gap-4 px-5 py-4 hover:bg-gray-50 transition-colors items-center"
                >
                  <div className="col-span-5 flex items-center gap-3">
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
                    <div className="min-w-0">
                      <p className="font-medium text-sm text-gray-900 truncate">{listing.title}</p>
                      <p className="text-xs text-gray-500 mt-0.5">
                        {listing.city} · {timeAgo(listing.created_at)}
                      </p>
                    </div>
                  </div>

                  <div className="col-span-2 text-center">
                    <span className="font-mono font-bold text-sm text-gray-900">
                      {listing.is_free ? 'FREE' : formatPrice(listing.price ?? 0)}
                    </span>
                  </div>

                  <div className="col-span-2 text-center">
                    <span className="text-sm text-gray-600 flex items-center justify-center gap-1">
                      <Eye className="w-3.5 h-3.5" />
                      {listing.views_count || 0}
                    </span>
                  </div>

                  <div className="col-span-1 flex justify-center">
                    <ListingStatusBadge status={listing.status} />
                  </div>

                  <div className="col-span-2 flex items-center justify-end">
                    <ListingActionsMenu
                      listing={{
                        id: listing.id,
                        title: listing.title,
                        slug: listing.slug,
                        status: listing.status,
                      }}
                    />
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Mobile stack */}
          <div className="space-y-3 md:hidden">
            {filtered.map((listing) => (
              <div
                key={listing.id}
                className="bg-white rounded-2xl border border-gray-200 p-4 flex items-center gap-3"
              >
                <div className="w-14 h-14 rounded-xl bg-gray-100 overflow-hidden shrink-0">
                  {listing.photos?.[0] ? (
                    <Image
                      src={listing.photos[0]}
                      alt={listing.title}
                      width={56}
                      height={56}
                      className="object-cover w-full h-full"
                    />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center">
                      <ImageIcon className="w-5 h-5 text-gray-400" />
                    </div>
                  )}
                </div>

                <div className="flex-1 min-w-0">
                  <p className="font-medium text-sm text-gray-900 truncate">{listing.title}</p>
                  <div className="flex items-center gap-2 mt-0.5 flex-wrap">
                    <span className="font-mono text-sm font-bold text-gray-700">
                      {listing.is_free ? 'FREE' : formatPrice(listing.price ?? 0)}
                    </span>
                    <ListingStatusBadge status={listing.status} />
                  </div>
                  <p className="text-xs text-gray-400 mt-1 flex items-center gap-1">
                    <Eye className="w-3 h-3" />
                    {listing.views_count || 0} · {timeAgo(listing.created_at)}
                  </p>
                </div>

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
        </>
      )}
    </div>
  )
}
