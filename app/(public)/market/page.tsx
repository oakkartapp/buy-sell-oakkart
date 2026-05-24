import { Suspense } from 'react'
import { createClient } from '@/lib/supabase/server'
import type { ListingBrowse } from '@/lib/types'
import type { ListingCardData } from '@/components/listings/ListingCard'
import { MARKET_CATEGORIES } from '@/lib/constants/categories'
import MarketBrowseClient from './MarketBrowseClient'
import { ListingGridSkeleton } from '@/components/listings/ListingGrid'

export const revalidate = 300

const PAGE_SIZE = 24

type SearchParams = {
  city?: string
  category?: string
  subcategory?: string
  condition?: string
  min?: string
  max?: string
  area?: string
  age?: string
  verified?: string
  featured?: string
  sort?: string
  page?: string
}

async function fetchListings(params: SearchParams) {
  const supabase = await createClient()

  let query = supabase
    .from('listings')
    .select(
      `id, title, slug, price, is_negotiable, is_free,
       photos, city, area, category, subcategory,
       condition, is_featured, featured_until,
       views_count, published_at, created_at, whatsapp,
       seller_profiles (
         display_name, rating, subscription_tier
       )`,
      { count: 'exact' }
    )
    .eq('status', 'active')

  if (params.city) query = query.eq('city', params.city)
  if (params.category) query = query.eq('category', params.category)
  if (params.subcategory) query = query.eq('subcategory', params.subcategory)
  if (params.condition) query = query.eq('condition', params.condition)
  if (params.min) query = query.gte('price', Number(params.min))
  if (params.max) query = query.lte('price', Number(params.max))
  if (params.area) query = query.eq('area', params.area)
  if (params.featured === 'true') query = query.eq('is_featured', true)
  if (params.age === 'today') {
    query = query.gte('published_at', new Date(Date.now() - 86400000).toISOString())
  } else if (params.age === 'week') {
    query = query.gte('published_at', new Date(Date.now() - 7 * 86400000).toISOString())
  } else if (params.age === 'month') {
    query = query.gte('published_at', new Date(Date.now() - 30 * 86400000).toISOString())
  }

  const sort = params.sort ?? 'newest'
  if (sort === 'price_low') query = query.order('price', { ascending: true })
  else if (sort === 'price_high') query = query.order('price', { ascending: false })
  else if (sort === 'most_viewed') query = query.order('views_count', { ascending: false })
  else {
    query = query
      .order('is_featured', { ascending: false })
      .order('published_at', { ascending: false })
  }

  const currentPage = Number(params.page ?? 1)
  const offset = (currentPage - 1) * PAGE_SIZE
  const { data, count, error } = await query.range(offset, offset + PAGE_SIZE - 1)

  if (error) throw new Error(error.message)
  return { listings: (data ?? []) as unknown as ListingBrowse[], total: count ?? 0 }
}

async function fetchFeatured(params: SearchParams): Promise<ListingBrowse[]> {
  const supabase = await createClient()
  const q = supabase
    .from('listings')
    .select(
      `id, title, slug, price, is_negotiable, is_free,
       photos, city, area, category, subcategory,
       condition, is_featured, featured_until,
       views_count, published_at, created_at, whatsapp,
       seller_profiles ( display_name, rating, subscription_tier )`
    )
    .eq('status', 'active')
    .eq('is_featured', true)
    .gt('featured_until', new Date().toISOString())
    .limit(6)

  if (params.city) q.eq('city', params.city)
  const { data } = await q
  return (data ?? []) as unknown as ListingBrowse[]
}

// Server action for load-more (passed to client component as serialisable data)
function toListing(r: ListingBrowse): ListingCardData {
  return {
    id: r.id,
    title: r.title,
    slug: r.slug,
    price: r.price,
    is_negotiable: r.is_negotiable,
    is_free: r.is_free,
    photos: r.photos,
    city: r.city,
    area: r.area,
    category: r.category,
    condition: r.condition,
    is_featured: r.is_featured,
    featured_until: r.featured_until,
    views_count: r.views_count,
    published_at: r.published_at,
    created_at: r.created_at,
    whatsapp: r.whatsapp,
    seller_profiles: r.seller_profiles
      ? {
          display_name: r.seller_profiles.display_name,
          rating: r.seller_profiles.rating,
          subscription_tier: r.seller_profiles.subscription_tier,
        }
      : null,
  }
}

export async function generateMetadata({
  searchParams,
}: {
  searchParams: Promise<SearchParams>
}) {
  const sp = await searchParams
  const city = sp.city ?? 'Mumbai'
  const categorySlug = sp.category ?? ''
  const catDef = MARKET_CATEGORIES.find((c) => c.slug === categorySlug)
  const categoryName = catDef?.name ?? ''

  return {
    title: categoryName
      ? `${categoryName} for Sale in ${city} | Buy Used ${categoryName} — Oakkart`
      : `Buy & Sell Locally in ${city} | Oakkart Market`,
    description: categoryName
      ? `Buy and sell used ${categoryName} in ${city}. Verified listings from trusted local sellers. Contact sellers directly on WhatsApp. No commission.`
      : `Browse verified second-hand listings in ${city}. Furniture, electronics, vehicles, mobiles and more. Contact sellers directly on WhatsApp.`,
    alternates: {
      canonical: `https://oakkart.com/market${categorySlug ? `/${categorySlug}` : ''}`,
    },
    openGraph: {
      title: categoryName
        ? `${categoryName} for Sale in ${city} | Oakkart`
        : `Buy & Sell Locally in ${city} | Oakkart Market`,
      type: 'website' as const,
    },
  }
}

export default async function MarketPage({
  searchParams,
}: {
  searchParams: Promise<SearchParams>
}) {
  const sp = await searchParams
  const city = sp.city ?? 'Mumbai'
  const categorySlug = sp.category ?? ''
  const catDef = MARKET_CATEGORIES.find((c) => c.slug === categorySlug)

  const [{ listings, total }, featured] = await Promise.all([
    fetchListings(sp),
    fetchFeatured(sp),
  ])

  const listingData = listings.map(toListing)
  const featuredData = featured.map(toListing)

  const subcategories = catDef?.subcategories.map((s) => s.name) ?? []

  const relatedSearches = [
    `Used ${catDef?.name ?? 'items'} in ${city}`,
    `Cheap ${catDef?.name ?? 'items'} ${city}`,
    `Buy ${catDef?.name ?? 'second hand'} ${city}`,
    `Sell ${catDef?.name ?? 'items'} ${city}`,
  ]

  return (
    <Suspense fallback={<ListingGridSkeleton />}>
      <MarketBrowseClient
        initialListings={listingData}
        featuredListings={featuredData}
        total={total}
        city={city}
        categorySlug={categorySlug}
        categoryLabel={catDef?.name}
        subcategories={subcategories}
        relatedSearches={relatedSearches}
        searchParams={sp}
      />
    </Suspense>
  )
}
