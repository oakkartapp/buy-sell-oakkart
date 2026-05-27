import Image from 'next/image'
import Link from 'next/link'
import { MapPin, CheckCircle, Star, Clock, Building2, ImageIcon } from 'lucide-react'
import { cn } from '@/lib/utils/cn'
import { formatPrice } from '@/lib/utils/formatPrice'
import type { BusinessBrowse } from '@/lib/types'

interface SupplierCardProps {
  business: BusinessBrowse
  compact?: boolean
  className?: string
}

export default function SupplierCard({ business, compact, className }: SupplierCardProps) {
  const yearsSince = business.established_year
    ? new Date().getFullYear() - business.established_year
    : null

  const waUrl = business.whatsapp
    ? `https://wa.me/91${business.whatsapp}?text=${encodeURIComponent(`Hi, I found your business on Oakkart. I'd like to discuss a requirement. Please share details.`)}`
    : null

  const href = `/business/${business.city?.toLowerCase() ?? 'mumbai'}/${business.slug}`

  return (
    <article
      className={cn(
        'bg-white border border-gray-200 rounded-xl overflow-hidden hover:shadow-md transition-all duration-200',
        className
      )}
    >
      <div className="flex gap-4 p-4">
        {/* Logo */}
        <Link href={href} className="shrink-0">
          <div className="relative w-20 h-20 rounded-xl bg-gray-100 overflow-hidden border border-gray-200">
            {business.logo_url ? (
              <Image src={business.logo_url} alt={business.business_name} fill className="object-contain p-1" sizes="80px" />
            ) : (
              <div className="absolute inset-0 flex items-center justify-center">
                <Building2 className="w-8 h-8 text-gray-300" />
              </div>
            )}
          </div>
        </Link>

        {/* Content */}
        <div className="flex-1 min-w-0">
          <div className="flex items-start justify-between gap-2 flex-wrap">
            <Link href={href}>
              <h3 className="font-semibold text-gray-900 hover:text-teal-700 transition-colors leading-snug">
                {business.business_name}
              </h3>
            </Link>
            <div className="flex items-center gap-1.5 shrink-0 flex-wrap">
              {business.rating && (
                <span className="inline-flex items-center gap-1 text-xs font-bold text-amber-700 bg-amber-50 border border-amber-200 px-2 py-0.5 rounded-full">
                  <Star className="w-3 h-3 fill-amber-500 text-amber-500" />
                  {business.rating.toFixed(1)}
                </span>
              )}
              {business.is_verified && (
                <span className="inline-flex items-center gap-1 text-xs font-semibold text-green-700 bg-green-50 border border-green-200 px-2 py-0.5 rounded-full">
                  <CheckCircle className="w-3 h-3" /> Verified
                </span>
              )}
              {business.gst_number && (
                <span className="text-xs font-semibold text-purple-700 bg-purple-50 border border-purple-200 px-2 py-0.5 rounded-full">
                  GST
                </span>
              )}
            </div>
          </div>

          {/* Category + type */}
          <div className="flex items-center gap-2 mt-0.5 flex-wrap">
            {business.category && (
              <span className="text-xs font-medium text-teal-700 bg-teal-50 px-2 py-0.5 rounded-full">
                {business.category}
              </span>
            )}
            {business.business_type && (
              <span className="text-xs text-gray-500">{business.business_type}</span>
            )}
            {yearsSince && <span className="text-xs text-gray-500">{yearsSince} yrs</span>}
          </div>

          {/* Location + response */}
          <div className="flex items-center gap-3 mt-1.5 flex-wrap">
            {business.city && (
              <p className="text-xs text-gray-500 flex items-center gap-1">
                <MapPin className="w-3 h-3 shrink-0" />
                {business.city}
              </p>
            )}
            {business.response_time && (
              <span className="text-xs text-blue-600 flex items-center gap-1">
                <Clock className="w-3 h-3" /> {business.response_time}
              </span>
            )}
          </div>

          {!compact && (
            <>
              {business.tagline && (
                <p className="text-xs text-gray-600 mt-1 line-clamp-1">{business.tagline}</p>
              )}

              {/* CTAs */}
              <div className="flex items-center gap-2 mt-3 flex-wrap">
                {waUrl && (
                  <a
                    href={waUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 bg-[#25D366] hover:bg-[#20BD5C] text-white text-xs font-semibold px-3 py-1.5 rounded-lg transition-colors"
                  >
                    💬 Contact Supplier
                  </a>
                )}
                <Link
                  href={href}
                  className="inline-flex items-center gap-1.5 bg-teal-600 hover:bg-teal-700 text-white text-xs font-semibold px-3 py-1.5 rounded-lg transition-colors"
                >
                  Get Quote
                </Link>
              </div>
            </>
          )}
        </div>
      </div>
    </article>
  )
}
