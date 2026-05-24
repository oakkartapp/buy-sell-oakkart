import { cn } from '@/lib/utils/cn'
import { formatPrice } from '@/lib/utils/formatPrice'

interface PriceTagProps {
  price: number | null
  isFree?: boolean
  isNegotiable?: boolean
  size?: 'sm' | 'md' | 'lg'
  className?: string
}

export default function PriceTag({
  price,
  isFree,
  isNegotiable,
  size = 'md',
  className,
}: PriceTagProps) {
  const sizes = {
    sm: 'text-base',
    md: 'text-lg',
    lg: 'text-2xl',
  }

  return (
    <div className={cn('flex items-center gap-2 flex-wrap', className)}>
      <span className={cn('price font-semibold text-primary', sizes[size])}>
        {isFree || price === 0 ? 'Free' : price ? formatPrice(price) : 'Price on request'}
      </span>
      {isNegotiable && price && price > 0 && (
        <span className="text-xs text-muted bg-gray-100 px-1.5 py-0.5 rounded-pill">
          Negotiable
        </span>
      )}
    </div>
  )
}
