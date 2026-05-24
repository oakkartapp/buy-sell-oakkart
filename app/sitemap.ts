import type { MetadataRoute } from 'next'
import { createClient } from '@/lib/supabase/server'

const BASE_URL = 'https://oakkart.com'

type ListingRow = { id: string; slug: string; published_at: string | null }
type BusinessRow = { slug: string; city: string | null; created_at: string }

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const supabase = await createClient()

  const { data: listingsData } = await supabase
    .from('listings')
    .select('id, slug, published_at')
    .eq('status', 'active')
    .order('published_at', { ascending: false })
    .limit(1000)
  const listings = listingsData as ListingRow[] | null

  const { data: businessesData } = await supabase
    .from('business_profiles')
    .select('slug, city, created_at')
    .limit(500)
  const businesses = businessesData as BusinessRow[] | null

  const staticPages: MetadataRoute.Sitemap = [
    { url: BASE_URL, lastModified: new Date(), priority: 1.0, changeFrequency: 'daily' },
    { url: `${BASE_URL}/market`, priority: 0.9, changeFrequency: 'hourly' },
    { url: `${BASE_URL}/services`, priority: 0.9, changeFrequency: 'daily' },
    { url: `${BASE_URL}/business`, priority: 0.9, changeFrequency: 'daily' },
    { url: `${BASE_URL}/mumbai`, priority: 0.8, changeFrequency: 'daily' },
    { url: `${BASE_URL}/pune`, priority: 0.8, changeFrequency: 'daily' },
    { url: `${BASE_URL}/delhi`, priority: 0.8, changeFrequency: 'daily' },
    { url: `${BASE_URL}/bangalore`, priority: 0.8, changeFrequency: 'daily' },
    { url: `${BASE_URL}/list-your-business`, priority: 0.7, changeFrequency: 'monthly' },
    { url: `${BASE_URL}/about`, priority: 0.5, changeFrequency: 'monthly' },
    { url: `${BASE_URL}/contact`, priority: 0.5, changeFrequency: 'monthly' },
    { url: `${BASE_URL}/safety-tips`, priority: 0.4, changeFrequency: 'monthly' },
  ]

  const listingPages: MetadataRoute.Sitemap = (listings ?? []).map((l) => ({
    url: `${BASE_URL}/listing/${l.slug}-${l.id}`,
    lastModified: l.published_at ? new Date(l.published_at) : new Date(),
    priority: 0.6,
    changeFrequency: 'weekly' as const,
  }))

  const businessPages: MetadataRoute.Sitemap = (businesses ?? []).map((b) => ({
    url: `${BASE_URL}/business/${b.city?.toLowerCase() ?? 'india'}/${b.slug}`,
    lastModified: new Date(b.created_at),
    priority: 0.7,
    changeFrequency: 'weekly' as const,
  }))

  return [...staticPages, ...listingPages, ...businessPages]
}
