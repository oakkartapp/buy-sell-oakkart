import { Award } from 'lucide-react'
import { cn } from '@/lib/utils/cn'

interface TopSellerBadgeProps {
  size?: 'sm' | 'md'
  className?: string
}

export default function TopSellerBadge({ size = 'md', className }: TopSellerBadgeProps) {
  return (
    <span
      className={cn(
        'inline-flex items-center gap-1 bg-amber-100 text-amber-700 border border-amber-200 font-bold rounded-full',
        size === 'sm' ? 'text-[10px] px-2 py-0.5' : 'text-xs px-2.5 py-1',
        className
      )}
    >
      <Award className={size === 'sm' ? 'w-2.5 h-2.5' : 'w-3 h-3'} />
      Top Seller
    </span>
  )
}
