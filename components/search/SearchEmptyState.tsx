import Link from 'next/link'
import { SearchX, ChevronRight, Plus } from 'lucide-react'
import { MARKET_CATEGORIES } from '@/lib/constants/categories'

interface SearchEmptyStateProps {
  query: string
  section?: string
}

const TIPS = [
  'Check spelling',
  'Use simpler keywords',
  'Try a related category',
  'Remove city or category filters',
]

function getRelatedCategories(q: string) {
  const ql = q.toLowerCase()
  return MARKET_CATEGORIES.filter((c) =>
    c.name.toLowerCase().includes(ql) || c.subcategories.some((s) => s.name.toLowerCase().includes(ql))
  ).slice(0, 5)
}

export default function SearchEmptyState({ query, section }: SearchEmptyStateProps) {
  const showCategories = !section || section === 'all' || section === 'market'
  const relatedCategories = query && showCategories ? getRelatedCategories(query) : []

  const entityLabel =
    section === 'services' ? 'service providers' : section === 'business' ? 'businesses' : 'listings'

  return (
    <div className="text-center py-16 bg-white rounded-2xl border border-gray-200">
      <div className="w-16 h-16 bg-gray-100 rounded-2xl flex items-center justify-center mx-auto mb-5">
        <SearchX className="w-8 h-8 text-gray-400" />
      </div>

      <h2 className="font-display font-bold text-xl text-gray-900 mb-2">
        {query ? `No results for “${query}”` : `No ${entityLabel} found`}
      </h2>

      <p className="text-gray-500 text-sm max-w-sm mx-auto mb-8">
        {query
          ? `We couldn’t find anything matching your search. Try different keywords or post a requirement — sellers will respond directly.`
          : `Try adjusting your filters or browse a different category.`}
      </p>

      {/* Tips */}
      {query && (
        <div className="bg-gray-50 rounded-xl p-5 max-w-sm mx-auto mb-6 text-left">
          <p className="font-semibold text-sm text-gray-700 mb-3">Try these instead:</p>
          <ul className="space-y-2">
            {TIPS.map((tip) => (
              <li key={tip} className="flex items-center gap-2 text-sm text-gray-600">
                <ChevronRight className="w-3 h-3 text-gray-400 shrink-0" />
                {tip}
              </li>
            ))}
          </ul>
        </div>
      )}

      {/* Related categories */}
      {relatedCategories.length > 0 && (
        <div className="mb-6">
          <p className="text-sm text-gray-600 mb-3">Browse these categories:</p>
          <div className="flex flex-wrap gap-2 justify-center">
            {relatedCategories.map((cat) => (
              <Link
                key={cat.slug}
                href={`/market/${cat.slug}`}
                className="text-sm bg-white border border-gray-200 hover:border-primary hover:text-primary text-gray-700 px-3 py-1.5 rounded-full transition-colors"
              >
                {cat.name}
              </Link>
            ))}
          </div>
        </div>
      )}

      {/* Post requirement CTA */}
      <Link
        href="/post-requirement"
        className="inline-flex items-center gap-2 bg-primary hover:bg-primary/90 text-white font-semibold px-6 py-3 rounded-xl transition-colors"
      >
        <Plus className="w-4 h-4" />
        Post a Requirement
      </Link>
      <p className="text-xs text-gray-400 mt-2">Sellers will contact you on WhatsApp</p>
    </div>
  )
}
