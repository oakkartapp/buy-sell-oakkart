import Image from 'next/image'
import Link from 'next/link'
import { ImageIcon } from 'lucide-react'
import { cn } from '@/lib/utils/cn'
import { formatPrice } from '@/lib/utils/formatPrice'
import type { BusinessProductCard } from '@/lib/types'

interface ProductCardProps {
  product: BusinessProductCard
  businessSlug: string
  businessCity: string
  businessWhatsApp?: string | null
  businessName?: string | null
  className?: string
}

export default function ProductCard({
  product,
  businessSlug,
  businessCity,
  businessWhatsApp,
  businessName,
  className,
}: ProductCardProps) {
  const photo = product.photos?.at(0) ?? null
  const specEntries = product.specifications ? Object.entries(product.specifications).slice(0, 2) : []
  const href = `/business/${businessCity.toLowerCase()}/${businessSlug}`

  const waUrl = businessWhatsApp
    ? `https://wa.me/91${businessWhatsApp}?text=${encodeURIComponent(`Hi${businessName ? ` ${businessName}` : ''}, I'm interested in "${product.title}" listed on Oakkart. Please share pricing and availability.`)}`
    : null

  return (
    <article
      className={cn(
        'bg-white border border-gray-200 rounded-xl overflow-hidden hover:shadow-md transition-all duration-200',
        className
      )}
    >
      {/* Photo */}
      <Link href={href}>
        <div className="relative aspect-[4/3] bg-gray-100">
          {photo ? (
            <Image src={photo} alt={product.title} fill className="object-cover" sizes="(max-width: 640px) 50vw, 33vw" />
          ) : (
            <div className="absolute inset-0 flex items-center justify-center">
              <ImageIcon className="w-10 h-10 text-gray-300" />
            </div>
          )}
          {product.is_featured && (
            <span className="absolute top-2 left-2 bg-amber-500 text-white text-[10px] font-bold px-2 py-0.5 rounded-md">
              ⭐ Featured
            </span>
          )}
        </div>
      </Link>

      <div className="p-3">
        <Link href={href}>
          <h3 className="font-semibold text-sm text-gray-900 line-clamp-2 hover:text-teal-700 transition-colors leading-snug">
            {product.title}
          </h3>
        </Link>

        {/* Price */}
        <div className="mt-1.5">
          {product.show_price && product.price ? (
            <p className="font-mono font-bold text-base text-gray-900">
              {formatPrice(product.price)}
              {product.price_unit && (
                <span className="font-body font-normal text-xs text-gray-500 ml-1">/ {product.price_unit}</span>
              )}
            </p>
          ) : (
            <p className="text-sm font-semibold text-teal-700">Get Quote</p>
          )}
        </div>

        {/* MOQ */}
        {product.min_order_quantity && (
          <p className="text-xs text-gray-500 mt-0.5">
            MOQ: {product.min_order_quantity} {product.moq_unit ?? 'units'}
          </p>
        )}

        {/* Specs preview */}
        {specEntries.length > 0 && (
          <div className="mt-1.5 space-y-0.5">
            {specEntries.map(([key, val]) => (
              <p key={key} className="text-xs text-gray-500 truncate">
                <span className="font-medium text-gray-700">{key}:</span> {String(val)}
              </p>
            ))}
          </div>
        )}

        {/* CTA */}
        {waUrl ? (
          <a
            href={waUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="mt-3 w-full flex items-center justify-center gap-1.5 bg-[#25D366] hover:bg-[#20BD5C] text-white text-xs font-semibold py-2 rounded-lg transition-colors"
          >
            💬 Contact Supplier
          </a>
        ) : (
          <Link
            href={href}
            className="mt-3 w-full flex items-center justify-center bg-teal-600 hover:bg-teal-700 text-white text-xs font-semibold py-2 rounded-lg transition-colors"
          >
            Contact Supplier
          </Link>
        )}
      </div>
    </article>
  )
}
