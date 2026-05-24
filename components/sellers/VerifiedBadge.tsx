import { ShieldCheck } from 'lucide-react'
import { cn } from '@/lib/utils/cn'

interface VerifiedBadgeProps {
  label?: string
  size?: 'sm' | 'md'
  className?: string
}

export default function VerifiedBadge({
  label = 'Verified',
  size = 'sm',
  className,
}: VerifiedBadgeProps) {
  return (
    <span
      className={cn(
        'inline-flex items-center gap-1 font-medium text-success bg-green-50 rounded-pill',
        size === 'sm' ? 'text-xs px-2 py-0.5' : 'text-sm px-2.5 py-1',
        className
      )}
    >
      <ShieldCheck className={size === 'sm' ? 'h-3 w-3' : 'h-4 w-4'} />
      {label}
    </span>
  )
}
