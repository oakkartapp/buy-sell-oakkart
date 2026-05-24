import { cn } from '@/lib/utils/cn'

interface BadgeProps {
  variant?: 'default' | 'verified' | 'featured' | 'new' | 'sold' | 'pending' | 'pro' | 'premium'
  size?: 'sm' | 'md'
  children: React.ReactNode
  className?: string
}

export default function Badge({
  variant = 'default',
  size = 'sm',
  children,
  className,
}: BadgeProps) {
  const variants = {
    default: 'bg-gray-100 text-gray-700',
    verified: 'bg-green-50 text-success',
    featured: 'bg-amber-50 text-amber-700',
    new: 'bg-blue-50 text-blue-700',
    sold: 'bg-gray-100 text-gray-500',
    pending: 'bg-yellow-50 text-yellow-700',
    pro: 'bg-primary-50 text-primary',
    premium: 'bg-purple-50 text-purple-700',
  }

  const sizes = {
    sm: 'text-xs px-2 py-0.5',
    md: 'text-sm px-2.5 py-1',
  }

  return (
    <span
      className={cn(
        'inline-flex items-center gap-1 font-medium rounded-pill whitespace-nowrap',
        variants[variant],
        sizes[size],
        className
      )}
    >
      {children}
    </span>
  )
}
