import Link from 'next/link'
import { MapPin, Star, CheckCircle, MessageCircle } from 'lucide-react'
import { createClient } from '@/lib/supabase/server'
import SearchEmptyState from './SearchEmptyState'

interface ServiceProvider {
  id: string
  slug: string
  business_name: string
  service_category: string
  city: string
  areas_served: string[] | null
  rating: number | null
  review_count: number | null
  price_range_min: number | null
  experience_years: number | null
  is_verified: boolean
  contact_whatsapp: string | null
}

interface ServicesSearchResultsProps {
  query: string
  city?: string
}

export default async function ServicesSearchResults({ query, city }: ServicesSearchResultsProps) {
  const supabase = await createClient()

  let q = (supabase as any) // eslint-disable-line @typescript-eslint/no-explicit-any
    .from('service_providers')
    .select('id, slug, business_name, service_category, city, areas_served, rating, review_count, price_range_min, experience_years, is_verified, contact_whatsapp')
    .limit(12)

  if (query) {
    q = q.textSearch('business_name', query, { type: 'websearch' })
  }
  if (city) {
    q = q.eq('city', city)
  }

  const { data: providers } = await q

  const list = (providers ?? []) as ServiceProvider[]

  if (list.length === 0) {
    return <SearchEmptyState query={query} section="services" />
  }

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-2 xl:grid-cols-3 gap-4">
      {list.map((provider) => {
        const waUrl = provider.contact_whatsapp
          ? `https://wa.me/91${provider.contact_whatsapp}?text=${encodeURIComponent(
              `Hi! I found you on Oakkart. I need help with: ${provider.service_category}`
            )}`
          : null

        return (
          <div
            key={provider.id}
            className="bg-white rounded-xl border border-gray-200 p-4 hover:shadow-md transition-shadow"
          >
            <div className="flex items-start gap-3 mb-3">
              <div className="w-12 h-12 bg-indigo-100 rounded-xl flex items-center justify-center shrink-0 text-indigo-600 font-bold text-lg">
                {provider.business_name.charAt(0).toUpperCase()}
              </div>
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-1.5 flex-wrap">
                  <h3 className="font-display font-semibold text-sm text-gray-900 truncate">
                    {provider.business_name}
                  </h3>
                  {provider.is_verified && (
                    <CheckCircle className="w-3.5 h-3.5 text-green-500 shrink-0" />
                  )}
                </div>
                <p className="text-xs text-gray-500 mt-0.5">{provider.service_category}</p>
              </div>
            </div>

            <div className="flex items-center gap-3 text-xs text-gray-500 mb-3">
              <span className="flex items-center gap-1">
                <MapPin className="w-3 h-3 shrink-0" />
                {provider.city}
              </span>
              {provider.rating && (
                <span className="flex items-center gap-1">
                  <Star className="w-3 h-3 text-amber-400 fill-amber-400 shrink-0" />
                  {provider.rating.toFixed(1)}
                  {provider.review_count ? ` (${provider.review_count})` : ''}
                </span>
              )}
              {provider.experience_years && (
                <span>{provider.experience_years}yr exp</span>
              )}
            </div>

            {provider.price_range_min && (
              <p className="text-xs text-gray-500 mb-3">
                Starting from{' '}
                <span className="font-mono font-semibold text-gray-800">
                  ₹{provider.price_range_min.toLocaleString('en-IN')}
                </span>
              </p>
            )}

            <div className="flex gap-2">
              <Link
                href={`/provider/${provider.slug}`}
                className="flex-1 text-center text-xs font-semibold text-primary border border-primary hover:bg-primary/5 py-2 rounded-lg transition-colors"
              >
                View Profile
              </Link>
              {waUrl && (
                <a
                  href={waUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center gap-1 bg-[#25D366] hover:bg-[#20BD5C] text-white text-xs font-semibold px-3 py-2 rounded-lg transition-colors shrink-0"
                >
                  <MessageCircle className="w-3.5 h-3.5" />
                  Chat
                </a>
              )}
            </div>
          </div>
        )
      })}
    </div>
  )
}
