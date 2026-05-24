import Link from 'next/link'
import { LayoutGrid, ShoppingBag, Wrench, Building2 } from 'lucide-react'
import { cn } from '@/lib/utils/cn'

interface SectionCounts {
  market: number
  services: number
  business: number
}

interface SearchSectionTabsProps {
  query: string
  activeSection: string
  counts: SectionCounts
}

const TABS = [
  {
    value: 'all',
    label: 'All Results',
    icon: LayoutGrid,
    activeClass: 'border-primary text-primary',
  },
  {
    value: 'market',
    label: 'Market',
    icon: ShoppingBag,
    activeClass: 'border-amber-500 text-amber-600',
  },
  {
    value: 'services',
    label: 'Services',
    icon: Wrench,
    activeClass: 'border-indigo-500 text-indigo-600',
  },
  {
    value: 'business',
    label: 'Business',
    icon: Building2,
    activeClass: 'border-teal-500 text-teal-600',
  },
]

function formatCount(n: number): string {
  if (n > 999) return `${Math.floor(n / 1000)}k+`
  return String(n)
}

export default function SearchSectionTabs({
  query,
  activeSection,
  counts,
}: SearchSectionTabsProps) {
  const tabCount = (value: string) => {
    if (value === 'all') return counts.market + counts.services + counts.business
    return counts[value as keyof SectionCounts] ?? 0
  }

  const tabHref = (value: string) => {
    const base = query ? `/search?q=${encodeURIComponent(query)}` : '/search'
    if (value === 'all') return base
    return query
      ? `${base}&section=${value}`
      : `/search?section=${value}`
  }

  const isActive = (value: string) => {
    if (value === 'all') return !activeSection || activeSection === 'all'
    return activeSection === value
  }

  return (
    <div className="flex gap-1 overflow-x-auto scrollbar-hide border-b border-gray-200 mb-6">
      {TABS.map((tab) => {
        const active = isActive(tab.value)
        const count = tabCount(tab.value)
        return (
          <Link
            key={tab.value}
            href={tabHref(tab.value)}
            className={cn(
              'flex items-center gap-2 px-4 py-3 border-b-2 text-sm font-medium whitespace-nowrap transition-colors',
              active
                ? tab.activeClass
                : 'border-transparent text-gray-500 hover:text-gray-700'
            )}
          >
            <tab.icon className="w-4 h-4" />
            {tab.label}
            <span
              className={cn(
                'text-xs px-1.5 py-0.5 rounded-full font-semibold',
                active ? 'bg-primary/10 text-primary' : 'bg-gray-100 text-gray-500'
              )}
            >
              {formatCount(count)}
            </span>
          </Link>
        )
      })}
    </div>
  )
}
