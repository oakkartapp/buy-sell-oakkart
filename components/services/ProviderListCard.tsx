'use client'

import Image from 'next/image'
import Link from 'next/link'
import { MapPin, CheckCircle, Star, Clock, Phone, MessageCircle, ImageIcon } from 'lucide-react'
import { cn } from '@/lib/utils/cn'
import { formatPrice } from '@/lib/utils/formatPrice'
import type { ServiceProviderBrowse } from '@/lib/types'

interface ProviderListCardProps {
  provider: ServiceProviderBrowse
  className?: string
}

function buildWhatsAppUrl(phone: string, businessName: string): string {
  const msg = encodeURIComponent(`Hi, I found you on Oakkart. I need ${businessName} services. Please share your availability.`)
  return `https://wa.me/91${phone}?text=${msg}`
}

export default function ProviderListCard({ provider, className }: ProviderListCardProps) {
  const photo = provider.portfolio_photos?.at(0) ?? null
  const isPaid = provider.subscription_tier !== 'free'
  const isTrending = (provider.total_bookings ?? 0) > 50
  const isResponsive = provider.response_time && (
    provider.response_time.includes('min') || provider.response_time.includes('1 hr') || provider.response_time.includes('< 1')
  )
  const waUrl = provider.whatsapp ? buildWhatsAppUrl(provider.whatsapp, provider.business_name ?? 'this') : null
  const callUrl = provider.phone ? `tel:+91${provider.phone}` : null

  return (
    <article
      className={cn(
        'bg-white border border-gray-200 rounded-xl overflow-hidden',
        'hover:shadow-md transition-all duration-200',
        className
      )}
    >
      <div className="flex gap-4 p-4">
        {/* Photo */}
        <Link href={`/provider/${provider.slug}`} className="shrink-0">
          <div className="relative w-24 h-[72px] rounded-xl bg-gray-100 overflow-hidden">
            {photo ? (
              <Image src={photo} alt={provider.business_name ?? 'Provider'} fill className="object-cover" sizes="96px" />
            ) : (
              <div className="absolute inset-0 flex items-center justify-center">
                <ImageIcon className="w-8 h-8 text-gray-300" />
              </div>
            )}
          </div>
        </Link>

        {/* Main content */}
        <div className="flex-1 min-w-0">
          {/* Name + badges row */}
          <div className="flex items-start justify-between gap-2 flex-wrap">
            <Link href={`/provider/${provider.slug}`}>
              <h3 className="font-semibold text-gray-900 hover:text-indigo-700 transition-colors leading-snug">
                {provider.business_name}
              </h3>
            </Link>
            <div className="flex items-center gap-1.5 shrink-0 flex-wrap">
              {provider.rating && (
                <span className="inline-flex items-center gap-1 text-xs font-bold text-amber-700 bg-amber-50 border border-amber-200 px-2 py-0.5 rounded-full">
                  <Star className="w-3 h-3 fill-amber-500 text-amber-500" />
                  {provider.rating.toFixed(1)}
                </span>
              )}
              {provider.is_verified && (
                <span className="inline-flex items-center gap-1 text-xs font-semibold text-green-700 bg-green-50 border border-green-200 px-2 py-0.5 rounded-full">
                  <CheckCircle className="w-3 h-3" /> Verified
                </span>
              )}
              {isTrending && (
                <span className="text-xs font-semibold text-orange-700 bg-orange-50 border border-orange-200 px-2 py-0.5 rounded-full">
                  🔥 Trending
                </span>
              )}
            </div>
          </div>

          {/* Category + years */}
          <div className="flex items-center gap-2 mt-1 flex-wrap">
            {provider.service_category && (
              <span className="text-xs font-medium text-indigo-600 bg-indigo-50 px-2 py-0.5 rounded-full">
                {provider.service_category}
              </span>
            )}
            {provider.experience_years && (
              <span className="text-xs text-gray-500">{provider.experience_years} yrs exp</span>
            )}
          </div>

          {/* Location + response */}
          <div className="flex items-center gap-3 mt-1.5 flex-wrap">
            {provider.city && (
              <p className="text-xs text-gray-500 flex items-center gap-1">
                <MapPin className="w-3 h-3 shrink-0" />
                {provider.areas_served?.at(0) ?? provider.city}
              </p>
            )}
            {isResponsive && (
              <span className="text-xs text-blue-600 flex items-center gap-1">
                <Clock className="w-3 h-3" /> High response rate
              </span>
            )}
          </div>

          {/* Areas served */}
          {(provider.areas_served?.length ?? 0) > 0 && (
            <p className="text-xs text-gray-400 mt-1 truncate">
              Areas: {provider.areas_served.slice(0, 3).join(', ')}
              {(provider.areas_served.length ?? 0) > 3 && ' & more'}
            </p>
          )}

          {/* Price */}
          {(provider.price_range_min || provider.price_range_max) && (
            <p className="text-sm font-semibold text-gray-900 mt-2 font-mono">
              Starts{' '}
              {provider.price_range_min
                ? formatPrice(provider.price_range_min)
                : formatPrice(provider.price_range_max ?? 0)}
            </p>
          )}

          {/* CTAs */}
          <div className="flex items-center gap-2 mt-3 flex-wrap">
            {callUrl && (
              <a
                href={callUrl}
                className="inline-flex items-center gap-1.5 border border-gray-300 text-gray-700 text-xs font-semibold px-3 py-1.5 rounded-lg hover:bg-gray-50 transition-colors"
              >
                <Phone className="w-3.5 h-3.5" /> Call
              </a>
            )}
            {waUrl && (
              <a
                href={waUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 bg-[#25D366] hover:bg-[#20BD5C] text-white text-xs font-semibold px-3 py-1.5 rounded-lg transition-colors"
              >
                <MessageCircle className="w-3.5 h-3.5" /> WhatsApp
              </a>
            )}
            <Link
              href={`/provider/${provider.slug}`}
              className="inline-flex items-center gap-1.5 bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-semibold px-3 py-1.5 rounded-lg transition-colors"
            >
              Get Quote
            </Link>
          </div>
        </div>
      </div>
    </article>
  )
}
