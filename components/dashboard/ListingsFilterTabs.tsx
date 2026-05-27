'use client'

import { useState } from 'react'
import Link from 'next/link'
import Image from 'next/image'
import { Eye, ImageIcon, MapPin, MessageCircle, Plus } from 'lucide-react'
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
  contact_count: number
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
  userName?: string
  userPhone?: string
}

export default function ListingsFilterTabs({ listings, userName = '', userPhone = '' }: ListingsFilterTabsProps) {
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
      <div className="flex gap-1 overflow-x-auto pb-1 mb-5 scrollbar-hide">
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
        <div className="bg-white rounded-2xl border border-gray-200 text-center py-16">
          {activeTab === 'All' ? (
            <>
              <p className="text-gray-800 font-semibold mb-1">No ads yet</p>
              <p className="text-gray-500 text-sm mb-6">Post your first ad free — it takes 2 minutes</p>
              <Link
                href="/post"
                className="inline-flex items-center gap-2 bg-primary hover:bg-primary/90 text-white font-semibold px-6 py-3 rounded-xl transition-colors"
              >
                <Plus className="w-4 h-4" />
                Post Free Ad
              </Link>
            </>
          ) : (
            <p className="text-gray-500 text-sm">No {activeTab.toLowerCase()} ads</p>
          )}
        </div>
      ) : (
        <>
          {/* ── Desktop table ── */}
          <div className="bg-white rounded-2xl border border-gray-200 overflow-hidden hidden md:block">
            <div className="grid grid-cols-12 gap-4 px-5 py-3 bg-gray-50 border-b border-gray-200 text-xs font-semibold text-gray-500 uppercase tracking-wide">
              <div className="col-span-5">Listing</div>
              <div className="col-span-2 text-center">Price</div>
              <div className="col-span-2 text-center">Views / Contacts</div>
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
                      <p className="text-xs text-gray-500 mt-0.5 flex items-center gap-1">
                        <MapPin className="w-3 h-3 shrink-0" />
                        {listing.area ? `${listing.area}, ` : ''}{listing.city} · {timeAgo(listing.created_at)}
                      </p>
                    </div>
                  </div>

                  <div className="col-span-2 text-center">
                    <span className="font-mono font-bold text-sm text-gray-900">
                      {listing.is_free ? 'FREE' : formatPrice(listing.price ?? 0)}
                    </span>
                  </div>

                  <div className="col-span-2 text-center">
                    <div className="flex items-center justify-center gap-3 text-xs text-gray-500">
                      <span className="flex items-center gap-1">
                        <Eye className="w-3.5 h-3.5" />
                        {listing.views_count || 0}
                      </span>
                      {(listing.contact_count || 0) > 0 && (
                        <span className="flex items-center gap-1">
                          <MessageCircle className="w-3.5 h-3.5" />
                          {listing.contact_count}
                        </span>
                      )}
                    </div>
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
                      userName={userName}
                      userPhone={userPhone}
                    />
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* ── Mobile stack ── */}
          <div className="space-y-3 md:hidden">
            {filtered.map((listing) => (
              <div
                key={listing.id}
                className="bg-white rounded-2xl border border-gray-200 p-3"
              >
                <div className="flex gap-3">
                  {/* Thumbnail */}
                  <div className="w-16 h-16 rounded-xl bg-gray-100 overflow-hidden shrink-0">
                    {listing.photos?.[0] ? (
                      <Image
                        src={listing.photos[0]}
                        alt={listing.title}
                        width={64}
                        height={64}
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
                    <div className="flex items-start justify-between gap-2">
                      <p className="font-semibold text-sm text-gray-900 truncate flex-1">
                        {listing.title}
                      </p>
                      <ListingStatusBadge status={listing.status} />
                    </div>

                    <div className="flex items-center gap-2 mt-0.5">
                      <span className="font-mono text-sm font-bold text-gray-900">
                        {listing.is_free ? 'FREE' : formatPrice(listing.price ?? 0)}
                      </span>
                      <span className="text-xs text-gray-400 capitalize">· {listing.category}</span>
                    </div>

                    <p className="text-xs text-gray-400 mt-1 flex items-center gap-1">
                      <MapPin className="w-3 h-3 shrink-0" />
                      {listing.area ? `${listing.area}, ` : ''}{listing.city}
                    </p>

                    <div className="flex items-center gap-3 mt-1 text-xs text-gray-400">
                      <span className="flex items-center gap-1">
                        <Eye className="w-3 h-3" />
                        {listing.views_count || 0} views
                      </span>
                      {(listing.contact_count || 0) > 0 && (
                        <span className="flex items-center gap-1">
                          <MessageCircle className="w-3 h-3" />
                          {listing.contact_count} contacts
                        </span>
                      )}
                      <span>{timeAgo(listing.created_at)}</span>
                    </div>
                  </div>
                </div>

                {/* Actions row */}
                <div className="flex items-center justify-end mt-2 pt-2 border-t border-gray-100">
                  <ListingActionsMenu
                    listing={{
                      id: listing.id,
                      title: listing.title,
                      slug: listing.slug,
                      status: listing.status,
                    }}
                    userName={userName}
                    userPhone={userPhone}
                  />
                </div>
              </div>
            ))}
          </div>
        </>
      )}
    </div>
  )
}
