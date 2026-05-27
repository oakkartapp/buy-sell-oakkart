import Link from 'next/link'
import { cn } from '@/lib/utils/cn'
import type { ServiceCategory } from '@/lib/constants/services'

interface ServiceCategoryIconProps {
  category: ServiceCategory
  showTime?: boolean
  size?: 'sm' | 'md'
}

export default function ServiceCategoryIcon({
  category,
  showTime = true,
  size = 'md',
}: ServiceCategoryIconProps) {
  const isMd = size === 'md'

  return (
    <Link href={`/services/${category.slug}`} className="flex-shrink-0 group">
      <div className="flex flex-col items-center gap-1.5">
        <div
          className={cn(
            'rounded-full border border-gray-200 flex items-center justify-center',
            'group-hover:border-indigo-300 group-hover:bg-indigo-50 group-hover:scale-105',
            'transition-all duration-200',
            isMd ? 'w-16 h-16' : 'w-12 h-12'
          )}
        >
          <category.icon
            className={cn(
              'text-gray-500 group-hover:text-indigo-600 transition-colors duration-200',
              isMd ? 'w-7 h-7' : 'w-5 h-5'
            )}
          />
        </div>
        <span
          className={cn(
            'text-gray-700 group-hover:text-gray-900 font-medium text-center leading-tight transition-colors',
            isMd ? 'text-xs' : 'text-[10px]',
            'max-w-[64px]'
          )}
        >
          {category.label}
        </span>
        {showTime && (
          <span className="text-[10px] text-gray-400 leading-none">{category.time}</span>
        )}
      </div>
    </Link>
  )
}
