import Link from 'next/link'
import Image from 'next/image'
import { MapPin, CheckCircle, Building2 } from 'lucide-react'
import { cn } from '@/lib/utils/cn'
import type { BusinessBrowse } from '@/lib/types'

interface BusinessCardProps {
  business: BusinessBrowse
  className?: string
}

export default function BusinessCard({ business, className }: BusinessCardProps) {
  const href = `/business/${business.city?.toLowerCase() ?? 'mumbai'}/${business.slug}`
  const waUrl = business.whatsapp
    ? `https://wa.me/91${business.whatsapp}?text=${encodeURIComponent('Hi, I found your business on Oakkart. I want to discuss a requirement.')}`
    : null

  return (
    <article
      className={cn(
        'bg-white border border-gray-200 rounded-xl p-4 hover:shadow-md transition-all duration-200',
        className
      )}
    >
      <Link href={href} className="flex items-start gap-3">
        {/* Logo */}
        <div className="relative w-12 h-12 rounded-lg bg-gray-100 border border-gray-200 overflow-hidden shrink-0">
          {business.logo_url ? (
            <Image src={business.logo_url} alt={business.business_name} fill className="object-contain p-1" sizes="48px" />
          ) : (
            <div className="absolute inset-0 flex items-center justify-center">
              <Building2 className="w-6 h-6 text-gray-300" />
            </div>
          )}
        </div>

        <div className="flex-1 min-w-0">
          <h3 className="font-semibold text-gray-900 text-sm line-clamp-1 group-hover:text-teal-700">
            {business.business_name}
          </h3>
          {business.category && (
            <p className="text-xs text-teal-700 font-medium mt-0.5">{business.category}</p>
          )}
          <p className="text-xs text-gray-500 flex items-center gap-1 mt-0.5">
            <MapPin className="w-3 h-3 shrink-0" />
            {business.city}
          </p>
        </div>

        {business.is_verified && (
          <CheckCircle className="w-4 h-4 text-green-500 shrink-0 mt-0.5" />
        )}
      </Link>

      <div className="flex gap-2 mt-3">
        {waUrl && (
          <a
            href={waUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="flex-1 text-center text-xs font-semibold bg-[#25D366] hover:bg-[#20BD5C] text-white py-2 rounded-lg transition-colors"
          >
            Contact
          </a>
        )}
        <Link
          href={href}
          className="flex-1 text-center text-xs font-semibold bg-teal-600 hover:bg-teal-700 text-white py-2 rounded-lg transition-colors"
        >
          Get Quote
        </Link>
      </div>
    </article>
  )
}
