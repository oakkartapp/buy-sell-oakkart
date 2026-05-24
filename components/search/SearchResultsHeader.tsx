import Link from 'next/link'
import { X, MapPin } from 'lucide-react'
import Breadcrumb from '@/components/ui/Breadcrumb'

interface SearchResultsHeaderProps {
  query: string
  totalCount: number
  city?: string
}

export default function SearchResultsHeader({ query, totalCount, city }: SearchResultsHeaderProps) {
  const breadcrumbs = [
    { label: 'Home', href: '/' },
    { label: 'Search Results' },
  ]

  return (
    <div className="mb-4">
      <Breadcrumb items={breadcrumbs} />

      <div className="mt-3 flex items-center gap-3 flex-wrap">
        <h1 className="font-display font-bold text-xl text-gray-900">
          {query ? (
            <>
              Results for <span className="text-primary">&ldquo;{query}&rdquo;</span>
            </>
          ) : (
            'All Listings'
          )}
        </h1>
        {city && <span className="text-sm text-gray-500">in {city}</span>}
      </div>

      <div className="flex items-center gap-3 mt-1.5 flex-wrap">
        <p className="text-sm text-gray-500">
          <span className="font-semibold text-gray-700">
            {totalCount.toLocaleString('en-IN')}
          </span>{' '}
          results found
        </p>

        {query && (
          <div className="flex items-center gap-1.5 bg-primary/10 text-primary text-xs font-medium px-2.5 py-1 rounded-full">
            <span>&ldquo;{query}&rdquo;</span>
            <Link
              href="/search"
              className="hover:text-primary/70"
              aria-label="Clear search"
            >
              <X className="w-3 h-3" />
            </Link>
          </div>
        )}

        {city && (
          <div className="flex items-center gap-1.5 bg-gray-100 text-gray-700 text-xs font-medium px-2.5 py-1 rounded-full">
            <MapPin className="w-3 h-3 shrink-0" />
            <span>{city}</span>
            <Link
              href={`/search?q=${encodeURIComponent(query)}`}
              className="hover:text-gray-500"
              aria-label="Remove city filter"
            >
              <X className="w-3 h-3" />
            </Link>
          </div>
        )}
      </div>
    </div>
  )
}
