'use client'

import Link from 'next/link'
import { ChevronRight, CheckCircle, MessageCircle, Mail, AlertTriangle, ShieldCheck } from 'lucide-react'
import Avatar from '@/components/ui/Avatar'
import { TrustBadges } from '@/components/trust/TrustBadges'
import TopSellerBadge from '@/components/trust/TopSellerBadge'
import { buildListingWhatsAppUrl } from '@/lib/utils/buildWhatsAppUrl'

interface SellerCardSeller {
  id: string
  user_id?: string
  display_name: string | null
  rating: number | null
  review_count: number
  total_listings: number
  member_since: string
  subscription_tier: 'free' | 'basic' | 'pro'
  response_rate: number | null
  // is_verified now read from seller_profiles directly (RLS fix)
  is_verified?: boolean
  is_community_verified?: boolean
  is_top_seller?: boolean
  users: {
    whatsapp: string | null
    avatar_url: string | null
    name: string | null
  } | null
}

interface TrustScoreData {
  phone_verified: boolean
  whatsapp_verified: boolean
  community_verified: boolean
  gst_verified: boolean
  id_verified: boolean
}

interface SellerCardProps {
  seller: SellerCardSeller
  listingTitle: string
  listingId?: string
  phone?: string | null
  trust?: TrustScoreData | null
}

function memberSince(dateStr: string): string {
  return new Date(dateStr).toLocaleDateString('en-IN', { month: 'short', year: 'numeric' })
}

export default function SellerCard({ seller, listingTitle, trust }: SellerCardProps) {
  const phone = seller.users?.whatsapp ?? ''
  const waUrl = phone ? buildListingWhatsAppUrl(phone, listingTitle) : null
  // RLS fix: read is_verified from seller_profiles column, not from users join
  const isVerified = seller.is_verified || seller.subscription_tier !== 'free'
  const avatarUrl = seller.users?.avatar_url ?? undefined
  const displayName = seller.display_name ?? seller.users?.name ?? 'Seller'
  // Prefer user_id for public profile URL (matches reviews target_id pattern)
  const profileId = seller.user_id ?? seller.id

  return (
    <div className="bg-white border border-gray-200 rounded-2xl p-5 sticky top-20">
      {/* Seller header */}
      <div className="flex items-center gap-3 mb-4">
        <Link href={`/seller/${profileId}`}>
          <Avatar src={avatarUrl} alt={displayName} size="md" />
        </Link>
        <div className="flex-1 min-w-0">
          <Link
            href={`/seller/${profileId}`}
            className="font-semibold text-gray-900 text-sm hover:text-primary transition-colors flex items-center gap-1"
          >
            {displayName}
            <ChevronRight className="w-3.5 h-3.5" />
          </Link>
          {seller.is_top_seller && (
            <div className="mt-0.5">
              <TopSellerBadge size="sm" />
            </div>
          )}
          {!seller.is_top_seller && isVerified && (
            <span className="flex items-center gap-1 text-xs text-emerald-700 font-medium mt-0.5">
              <CheckCircle className="w-3 h-3 text-emerald-500" />
              Verified Seller
            </span>
          )}
        </div>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-3 gap-3 mb-4 text-center">
        <div className="bg-gray-50 rounded-lg p-2">
          <p className="font-semibold text-sm text-gray-900">
            {seller.rating ? seller.rating.toFixed(1) : 'New'}
          </p>
          {seller.review_count > 0 ? (
            <Link
              href={`/seller/${profileId}#reviews`}
              className="text-xs text-primary hover:underline"
            >
              {seller.review_count} reviews →
            </Link>
          ) : (
            <p className="text-xs text-gray-500">Rating</p>
          )}
        </div>
        <div className="bg-gray-50 rounded-lg p-2">
          <p className="font-semibold text-sm text-gray-900">{seller.total_listings}</p>
          <p className="text-xs text-gray-500">Listings</p>
        </div>
        <div className="bg-gray-50 rounded-lg p-2">
          <p className="font-semibold text-sm text-gray-900">{memberSince(seller.member_since)}</p>
          <p className="text-xs text-gray-500">Member</p>
        </div>
      </div>

      {/* WhatsApp CTA */}
      {waUrl ? (
        <a
          href={waUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="flex items-center justify-center gap-2 bg-[#25D366] hover:bg-[#20BD5C] text-white font-semibold text-sm py-3 rounded-xl transition-colors w-full mb-3"
        >
          <MessageCircle className="w-4 h-4" />
          Chat on WhatsApp
        </a>
      ) : (
        <button className="flex items-center justify-center gap-2 bg-[#25D366] text-white font-semibold text-sm py-3 rounded-xl w-full mb-3 opacity-50 cursor-not-allowed">
          <MessageCircle className="w-4 h-4" />
          WhatsApp Not Available
        </button>
      )}

      <button className="flex items-center justify-center gap-2 border border-gray-300 hover:border-gray-400 text-gray-700 font-medium text-sm py-3 rounded-xl transition-colors w-full">
        <Mail className="w-4 h-4" />
        Send Enquiry
      </button>

      {/* Trust & Verification (replaces hardcoded Oakkart Promise) */}
      {trust && (
        <div className="mt-4 pt-4 border-t border-gray-100">
          <p className="text-xs font-semibold text-gray-700 mb-2.5 flex items-center gap-1">
            <ShieldCheck className="w-3.5 h-3.5 text-primary" />
            Trust & Verification
          </p>
          <TrustBadges
            trust={trust}
            memberSince={seller.member_since}
            responseRate={seller.response_rate}
            size="sm"
          />
        </div>
      )}

      {/* Safety tips */}
      <details className="mt-4 border border-amber-200 bg-amber-50 rounded-xl">
        <summary className="px-4 py-3 cursor-pointer text-sm font-medium text-amber-800 flex items-center gap-2 list-none">
          <AlertTriangle className="w-4 h-4 shrink-0" />
          Safety Tips for Buyers
        </summary>
        <ul className="px-4 pb-4 space-y-1.5">
          {[
            'Meet in a public place',
            'Inspect the item before payment',
            'Never pay advance to unknown sellers',
            "Use Oakkart's report feature for suspicious posts",
          ].map((tip) => (
            <li key={tip} className="text-xs text-amber-700 flex items-start gap-2">
              <span className="mt-0.5">•</span>
              {tip}
            </li>
          ))}
        </ul>
      </details>
    </div>
  )
}
