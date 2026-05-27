'use client'

import { useState } from 'react'
import { Clock, ChevronDown, ChevronUp, Star, Zap } from 'lucide-react'
import { cn } from '@/lib/utils/cn'
import { formatPrice } from '@/lib/utils/formatPrice'
import type { ServicePackage } from '@/lib/types'

interface ServicePackageCardProps {
  pkg: ServicePackage
  providerSlug: string
  providerWhatsApp?: string | null
  providerName?: string | null
}

function buildPackageWhatsApp(phone: string, packageName: string, providerName: string): string {
  const msg = encodeURIComponent(
    `Hi ${providerName}, I saw your "${packageName}" package on Oakkart. I'd like to book this service. Please confirm availability.`
  )
  return `https://wa.me/91${phone}?text=${msg}`
}

export default function ServicePackageCard({
  pkg,
  providerSlug,
  providerWhatsApp,
  providerName,
}: ServicePackageCardProps) {
  const [expanded, setExpanded] = useState(false)

  const discount =
    pkg.original_price && pkg.price
      ? Math.round(((pkg.original_price - pkg.price) / pkg.original_price) * 100)
      : null

  const waUrl =
    providerWhatsApp && pkg.name
      ? buildPackageWhatsApp(providerWhatsApp, pkg.name, providerName ?? 'provider')
      : null

  return (
    <div
      className={cn(
        'bg-white border rounded-xl overflow-hidden transition-all duration-200',
        pkg.is_most_booked ? 'border-indigo-300 shadow-[0_0_0_1px_rgba(99,102,241,0.15)]' : 'border-gray-200'
      )}
    >
      <div className="p-4">
        {/* Most booked badge */}
        {pkg.is_most_booked && (
          <span className="inline-flex items-center gap-1 text-[10px] font-bold text-indigo-700 bg-indigo-50 border border-indigo-200 px-2 py-0.5 rounded-full mb-2">
            <Star className="w-2.5 h-2.5 fill-indigo-500 text-indigo-500" /> MOST BOOKED
          </span>
        )}

        <div className="flex items-start justify-between gap-3">
          <div className="flex-1 min-w-0">
            <h3 className="font-semibold text-gray-900 leading-snug">{pkg.name}</h3>

            {/* Price row */}
            <div className="flex items-baseline gap-2 mt-1.5">
              {pkg.price ? (
                <span className="font-mono font-bold text-lg text-gray-900">{formatPrice(pkg.price)}</span>
              ) : (
                <span className="text-sm text-gray-500">Price on request</span>
              )}
              {pkg.original_price && pkg.price && (
                <span className="font-mono text-sm text-gray-400 line-through">{formatPrice(pkg.original_price)}</span>
              )}
              {discount && (
                <span className="text-xs font-bold text-green-700 bg-green-50 px-1.5 py-0.5 rounded">
                  {discount}% OFF
                </span>
              )}
            </div>

            {/* Meta row */}
            <div className="flex items-center gap-3 mt-1.5 text-xs text-gray-500 flex-wrap">
              {pkg.duration_mins && (
                <span className="flex items-center gap-1">
                  <Clock className="w-3 h-3" /> {pkg.duration_mins} mins
                </span>
              )}
              {pkg.unit && <span>· {pkg.unit}</span>}
              {pkg.tier && (
                <span className={cn(
                  'px-1.5 py-0.5 rounded font-medium',
                  pkg.tier === 'premium' ? 'bg-amber-50 text-amber-700' : 'bg-gray-100 text-gray-600'
                )}>
                  {pkg.tier}
                </span>
              )}
            </div>
          </div>

          {/* Add / Book CTA */}
          <div className="shrink-0">
            {waUrl ? (
              <a
                href={waUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-semibold px-4 py-2 rounded-lg transition-colors"
              >
                <Zap className="w-3.5 h-3.5" /> Book
              </a>
            ) : (
              <a
                href={`/provider/${providerSlug}`}
                className="inline-flex items-center gap-1.5 bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-semibold px-4 py-2 rounded-lg transition-colors"
              >
                Book
              </a>
            )}
          </div>
        </div>

        {/* Description */}
        {pkg.description && (
          <p className="text-sm text-gray-600 mt-2 leading-relaxed">{pkg.description}</p>
        )}

        {/* What's included toggle */}
        {(pkg.what_is_included?.length ?? 0) > 0 && (
          <>
            <button
              onClick={() => setExpanded((v) => !v)}
              className="flex items-center gap-1 text-xs text-indigo-600 font-medium mt-2 hover:text-indigo-800 transition-colors"
            >
              {expanded ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
              {expanded ? 'Hide details' : 'View details'}
            </button>

            {expanded && (
              <ul className="mt-2 space-y-1">
                {pkg.what_is_included.map((item, i) => (
                  <li key={i} className="flex gap-2 text-xs text-gray-700">
                    <span className="text-indigo-500 shrink-0">✓</span>
                    {item}
                  </li>
                ))}
              </ul>
            )}
          </>
        )}
      </div>
    </div>
  )
}
