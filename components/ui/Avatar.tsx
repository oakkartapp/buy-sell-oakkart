import Image from 'next/image'
import { cn } from '@/lib/utils/cn'

interface AvatarProps {
  src?: string | null
  alt?: string
  size?: 'xs' | 'sm' | 'md' | 'lg' | 'xl'
  className?: string
}

const sizes = {
  xs: { px: 24, cls: 'h-6 w-6 text-xs' },
  sm: { px: 32, cls: 'h-8 w-8 text-sm' },
  md: { px: 40, cls: 'h-10 w-10 text-sm' },
  lg: { px: 56, cls: 'h-14 w-14 text-base' },
  xl: { px: 80, cls: 'h-20 w-20 text-lg' },
}

export default function Avatar({ src, alt = 'User', size = 'md', className }: AvatarProps) {
  const { px, cls } = sizes[size]
  const initials = alt
    .split(' ')
    .map((w) => w[0] ?? '')
    .join('')
    .toUpperCase()
    .slice(0, 2)

  return (
    <div
      className={cn(
        'relative rounded-full overflow-hidden bg-primary-100 flex items-center justify-center flex-shrink-0',
        cls,
        className
      )}
    >
      {src ? (
        <Image src={src} alt={alt} fill sizes={`${px}px`} className="object-cover" />
      ) : (
        <span className="font-semibold text-primary">{initials}</span>
      )}
    </div>
  )
}
