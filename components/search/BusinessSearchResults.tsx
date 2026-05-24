import Link from 'next/link'
import { MapPin, Star, CheckCircle, Globe } from 'lucide-react'
import { createClient } from '@/lib/supabase/server'
import { CITIES } from '@/lib/constants/cities'
import SearchEmptyState from './SearchEmptyState'

interface BusinessProfile {
  id: string
  slug: string
  business_name: string
  category: string
  city: string
  description: string | null
  rating: number | null
  review_count: number | null
  is_verified: boolean
  is_export_ready: boolean
  established_year: number | null
}

interface BusinessSearchResultsProps {
  query: string
  city?: string
}

export default async function BusinessSearchResults({ query, city }: BusinessSearchResultsProps) {
  const supabase = await createClient()

  let q = (supabase as any) // eslint-disable-line @typescript-eslint/no-explicit-any
    .from('business_profiles')
    .select('id, slug, business_name, category, city, description, rating, review_count, is_verified, is_export_ready, established_year')
    .limit(12)

  if (query) {
    q = q.textSearch('business_name', query, { type: 'websearch' })
  }
  if (city) {
    q = q.eq('city', city)
  }

  const { data: businesses } = await q

  const list = (businesses ?? []) as BusinessProfile[]

  if (list.length === 0) {
    return <SearchEmptyState query={query} section="business" />
  }

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-2 xl:grid-cols-3 gap-4">
      {list.map((biz) => {
        const citySlug =
          CITIES.find((c) => c.name === biz.city)?.slug ??
          biz.city?.toLowerCase().replace(/\s+/g, '-') ??
          'mumbai'

        return (
          <Link
            key={biz.id}
            href={`/business/${citySlug}/${biz.slug}`}
            className="bg-white rounded-xl border border-gray-200 p-4 hover:shadow-md transition-shadow block"
          >
            <div className="flex items-start gap-3 mb-3">
              <div className="w-12 h-12 bg-teal-100 rounded-xl flex items-center justify-center shrink-0 text-teal-600 font-bold text-lg">
                {biz.business_name.charAt(0).toUpperCase()}
              </div>
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-1.5 flex-wrap">
                  <h3 className="font-display font-semibold text-sm text-gray-900 truncate">
                    {biz.business_name}
                  </h3>
                  {biz.is_verified && (
                    <CheckCircle className="w-3.5 h-3.5 text-green-500 shrink-0" />
                  )}
                  {biz.is_export_ready && (
                    <Globe className="w-3.5 h-3.5 text-teal-500 shrink-0" />
                  )}
                </div>
                <p className="text-xs text-gray-500 mt-0.5">{biz.category}</p>
              </div>
            </div>

            {biz.description && (
              <p className="text-xs text-gray-600 line-clamp-2 mb-3">{biz.description}</p>
            )}

            <div className="flex items-center gap-3 text-xs text-gray-500">
              <span className="flex items-center gap-1">
                <MapPin className="w-3 h-3 shrink-0" />
                {biz.city}
              </span>
              {biz.rating && (
                <span className="flex items-center gap-1">
                  <Star className="w-3 h-3 text-amber-400 fill-amber-400 shrink-0" />
                  {biz.rating.toFixed(1)}
                  {biz.review_count ? ` (${biz.review_count})` : ''}
                </span>
              )}
              {biz.established_year && (
                <span>Est. {biz.established_year}</span>
              )}
            </div>
          </Link>
        )
      })}
    </div>
  )
}
