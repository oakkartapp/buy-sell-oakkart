import { notFound } from 'next/navigation'
import { Suspense } from 'react'
import { createClient } from '@/lib/supabase/server'
import type { ListingBrowse } from '@/lib/types'
import type { ListingCardData } from '@/components/listings/ListingCard'
import { MARKET_CATEGORIES } from '@/lib/constants/categories'
import MarketBrowseClient from '../MarketBrowseClient'
import { ListingGridSkeleton } from '@/components/listings/ListingGrid'

export const revalidate = 3600

const PAGE_SIZE = 24

type Params = { category: string }
type SearchParams = {
  city?: string
  subcategory?: string
  condition?: string
  min?: string
  max?: string
  area?: string
  age?: string
  sort?: string
  page?: string
  featured?: string
  verified?: string
}

async function fetchListings(categorySlug: string, sp: SearchParams) {
  const supabase = await createClient()

  let query = supabase
    .from('listings')
    .select(
      `id, title, slug, seller_id, price, is_negotiable, is_free,
       photos, city, area, category, subcategory,
       condition, is_featured, featured_until,
       views_count, published_at, created_at, whatsapp`,
      { count: 'exact' }
    )
    .eq('status', 'active')
    .eq('category', categorySlug)

  if (sp.city) query = query.eq('city', sp.city)
  if (sp.subcategory) query = query.eq('subcategory', sp.subcategory)
  if (sp.condition) query = query.eq('condition', sp.condition)
  if (sp.min) query = query.gte('price', Number(sp.min))
  if (sp.max) query = query.lte('price', Number(sp.max))
  if (sp.area) query = query.eq('area', sp.area)
  if (sp.featured === 'true') query = query.eq('is_featured', true)
  if (sp.age === 'today') {
    query = query.gte('published_at', new Date(Date.now() - 86400000).toISOString())
  } else if (sp.age === 'week') {
    query = query.gte('published_at', new Date(Date.now() - 7 * 86400000).toISOString())
  } else if (sp.age === 'month') {
    query = query.gte('published_at', new Date(Date.now() - 30 * 86400000).toISOString())
  }

  const sort = sp.sort ?? 'newest'
  if (sort === 'price_low') query = query.order('price', { ascending: true })
  else if (sort === 'price_high') query = query.order('price', { ascending: false })
  else if (sort === 'most_viewed') query = query.order('views_count', { ascending: false })
  else {
    query = query
      .order('is_featured', { ascending: false })
      .order('published_at', { ascending: false })
  }

  const offset = (Number(sp.page ?? 1) - 1) * PAGE_SIZE
  const { data, count, error } = await query.range(offset, offset + PAGE_SIZE - 1)
  if (error) throw new Error(error.message)
  return { listings: (data ?? []) as unknown as ListingBrowse[], total: count ?? 0 }
}

async function fetchFeatured(categorySlug: string, sp: SearchParams): Promise<ListingBrowse[]> {
  const supabase = await createClient()
  let q = supabase
    .from('listings')
    .select(
      `id, title, slug, seller_id, price, is_negotiable, is_free,
       photos, city, area, category, subcategory,
       condition, is_featured, featured_until,
       views_count, published_at, created_at, whatsapp`
    )
    .eq('status', 'active')
    .eq('category', categorySlug)
    .eq('is_featured', true)
    .gt('featured_until', new Date().toISOString())
    .limit(6)

  if (sp.city) q = q.eq('city', sp.city)
  const { data } = await q
  return (data ?? []) as unknown as ListingBrowse[]
}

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
  }
}

export async function generateStaticParams() {
  return MARKET_CATEGORIES.map((cat) => ({ category: cat.slug }))
}

export async function generateMetadata({
  params,
  searchParams,
}: {
  params: Promise<Params>
  searchParams: Promise<SearchParams>
}) {
  const { category: slug } = await params
  const sp = await searchParams
  const catDef = MARKET_CATEGORIES.find((c) => c.slug === slug)
  if (!catDef) return {}
  const city = sp.city ?? 'Mumbai'
  return {
    title: `${catDef.name} for Sale in ${city} | Buy Used ${catDef.name} — Oakkart`,
    description: `Buy and sell used ${catDef.name} in ${city}. Verified listings from trusted local sellers. Contact sellers directly on WhatsApp. No commission.`,
    keywords: [`${catDef.name} for sale ${city}`, `used ${catDef.name} ${city}`, `second hand ${catDef.name} ${city}`],
    alternates: { canonical: `https://oakkart.com/market/${slug}` },
    openGraph: { title: `${catDef.name} for Sale in ${city} | Oakkart`, type: 'website' as const },
  }
}

export default async function CategoryPage({
  params,
  searchParams,
}: {
  params: Promise<Params>
  searchParams: Promise<SearchParams>
}) {
  const { category: slug } = await params
  const sp = await searchParams
  const catDef = MARKET_CATEGORIES.find((c) => c.slug === slug)
  if (!catDef) notFound()

  const city = sp.city ?? 'Mumbai'

  const [{ listings, total }, featured] = await Promise.all([
    fetchListings(slug, sp),
    fetchFeatured(slug, sp),
  ])

  const listingData = listings.map(toListing)
  const featuredData = featured.map(toListing)

  const relatedSearches = [
    `Used ${catDef.name} in ${city}`,
    `Cheap ${catDef.name} ${city}`,
    `Buy second hand ${catDef.name} ${city}`,
    `Sell ${catDef.name} ${city}`,
  ]

  return (
    <Suspense fallback={<ListingGridSkeleton />}>
      <MarketBrowseClient
        initialListings={listingData}
        featuredListings={featuredData}
        total={total}
        city={city}
        categorySlug={slug}
        categoryLabel={catDef.name}
        subcategories={catDef.subcategories.map((s) => s.name)}
        relatedSearches={relatedSearches}
        searchParams={{ ...sp, category: slug }}
      />
    </Suspense>
  )
}
