'use client'

import Link from 'next/link'
import { ChevronRight, CheckCircle, MessageCircle, Mail, AlertTriangle } from 'lucide-react'
import Avatar from '@/components/ui/Avatar'
import { buildListingWhatsAppUrl } from '@/lib/utils/buildWhatsAppUrl'

interface SellerCardSeller {
  id: string
  display_name: string | null
  rating: number | null
  review_count: number
  total_listings: number
  member_since: string
  subscription_tier: 'free' | 'basic' | 'pro'
  response_rate: number | null
  users: {
    is_verified: boolean
    whatsapp: string | null
    avatar_url: string | null
    name: string | null
  } | null
}

interface SellerCardProps {
  seller: SellerCardSeller
  listingTitle: string
}

function memberSince(dateStr: string): string {
  return new Date(dateStr).toLocaleDateString('en-IN', { month: 'short', year: 'numeric' })
}

export default function SellerCard({ seller, listingTitle }: SellerCardProps) {
  const phone = seller.users?.whatsapp ?? ''
  const waUrl = phone ? buildListingWhatsAppUrl(phone, listingTitle) : null
  const isVerified = seller.users?.is_verified || seller.subscription_tier !== 'free'
  const avatarUrl = seller.users?.avatar_url ?? undefined
  const displayName = seller.display_name ?? seller.users?.name ?? 'Seller'

  return (
    <div className="bg-white border border-gray-200 rounded-2xl p-5 sticky top-20">
      {/* Seller header */}
      <div className="flex items-center gap-3 mb-4">
        <Link href={`/seller/${seller.id}`}>
          <Avatar src={avatarUrl} alt={displayName} size="md" />
        </Link>
        <div className="flex-1 min-w-0">
          <Link
            href={`/seller/${seller.id}`}
            className="font-semibold text-gray-900 text-sm hover:text-primary transition-colors flex items-center gap-1"
          >
            {displayName}
            <ChevronRight className="w-3.5 h-3.5" />
          </Link>
          {isVerified && (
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
          <p className="text-xs text-gray-500">Rating</p>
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

      {/* Oakkart Promise */}
      <div className="mt-4 pt-4 border-t border-gray-100">
        <p className="text-xs font-semibold text-gray-700 mb-2">🛡️ Oakkart Promise</p>
        {['Verified Seller', 'Direct WhatsApp Contact', 'Community Trusted'].map((item) => (
          <div key={item} className="flex items-center gap-2 mb-1">
            <CheckCircle className="w-3.5 h-3.5 text-emerald-500 shrink-0" />
            <span className="text-xs text-gray-600">{item}</span>
          </div>
        ))}
      </div>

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
