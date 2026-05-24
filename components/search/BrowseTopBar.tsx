'use client'

import { useRouter, useSearchParams } from 'next/navigation'
import { LayoutGrid, List } from 'lucide-react'
import { cn } from '@/lib/utils/cn'
import Breadcrumb from '@/components/ui/Breadcrumb'

interface BrowseTopBarProps {
  count: number
  city?: string
  categoryLabel?: string
  categorySlug?: string
  view: 'grid' | 'list'
  onViewChange: (v: 'grid' | 'list') => void
}

const SORT_OPTIONS = [
  { value: 'newest', label: 'Newest First' },
  { value: 'price_low', label: 'Price: Low to High' },
  { value: 'price_high', label: 'Price: High to Low' },
  { value: 'most_viewed', label: 'Most Viewed' },
  { value: 'featured', label: 'Featured First' },
]

export default function BrowseTopBar({
  count,
  city = 'Mumbai',
  categoryLabel,
  categorySlug,
  view,
  onViewChange,
}: BrowseTopBarProps) {
  const router = useRouter()
  const searchParams = useSearchParams()
  const sort = searchParams.get('sort') ?? 'newest'

  const updateSort = (value: string) => {
    const params = new URLSearchParams(searchParams.toString())
    params.set('sort', value)
    params.delete('page')
    router.push(`?${params.toString()}`, { scroll: false })
  }

  const breadcrumbs = [
    { label: 'Home', href: '/' },
    { label: 'Market', href: '/market' },
    ...(categoryLabel ? [{ label: categoryLabel, href: categorySlug ? `/market/${categorySlug}` : '/market' }] : []),
  ]

  return (
    <div className="flex items-center justify-between mb-4 flex-wrap gap-3">
      <div>
        <Breadcrumb items={breadcrumbs} />
        <p className="text-sm text-gray-500 mt-1">
          <span className="font-semibold text-gray-900">{count.toLocaleString('en-IN')}</span>{' '}
          listings in {city}
        </p>
      </div>

      <div className="flex items-center gap-3">
        <select
          value={sort}
          onChange={(e) => updateSort(e.target.value)}
          className="text-sm border border-gray-200 rounded-lg px-3 py-2 bg-white text-gray-700 focus:outline-none focus:border-primary cursor-pointer"
        >
          {SORT_OPTIONS.map((opt) => (
            <option key={opt.value} value={opt.value}>
              {opt.label}
            </option>
          ))}
        </select>

        <div className="flex border border-gray-200 rounded-lg overflow-hidden">
          <button
            onClick={() => onViewChange('grid')}
            aria-label="Grid view"
            className={cn('p-2 transition-colors', view === 'grid' ? 'bg-primary text-white' : 'hover:bg-gray-50')}
          >
            <LayoutGrid className="w-4 h-4" />
          </button>
          <button
            onClick={() => onViewChange('list')}
            aria-label="List view"
            className={cn('p-2 transition-colors', view === 'list' ? 'bg-primary text-white' : 'hover:bg-gray-50')}
          >
            <List className="w-4 h-4" />
          </button>
        </div>
      </div>
    </div>
  )
}
