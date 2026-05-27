import { createClient } from '@/lib/supabase/server'
import { MARKET_CATEGORIES, SERVICES_CATEGORIES, BUSINESS_CATEGORIES } from '@/lib/constants/categories'

const TRENDING = [
  { query: 'Used Sofa', category: 'Market', section: 'market' },
  { query: 'AC Repair', category: 'Services', section: 'services' },
  { query: 'iPhone for sale', category: 'Market', section: 'market' },
  { query: 'Packers and Movers', category: 'Services', section: 'services' },
  { query: 'Washing Machine', category: 'Market', section: 'market' },
  { query: 'Electrician', category: 'Services', section: 'services' },
  { query: 'Wholesale Supplier', category: 'Business', section: 'business' },
  { query: 'Used Laptop', category: 'Market', section: 'market' },
  { query: 'Deep Cleaning', category: 'Services', section: 'services' },
  { query: 'Study Table', category: 'Market', section: 'market' },
]

type Section = 'home' | 'market' | 'services' | 'business'

function getCategoryMatches(q: string, section: Section) {
  const ql = q.toLowerCase()
  const allCats = [
    ...(section === 'home' || section === 'market'
      ? MARKET_CATEGORIES.map((c) => ({ name: c.name, slug: c.slug, section: 'market' as const }))
      : []),
    ...(section === 'home' || section === 'services'
      ? SERVICES_CATEGORIES.flatMap((c) =>
          c.subcategories.map((s) => ({ name: s.name, slug: s.slug, section: 'services' as const }))
        )
      : []),
    ...(section === 'home' || section === 'business'
      ? BUSINESS_CATEGORIES.map((c) => ({ name: c.name, slug: c.slug, section: 'business' as const }))
      : []),
  ]
  return allCats
    .filter((c) => {
      const nl = c.name.toLowerCase()
      return nl.includes(ql) || ql.includes(nl.split(' ')[0] ?? '')
    })
    .slice(0, 3)
}

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url)
  const q = searchParams.get('q')?.trim() ?? ''
  const limit = Math.min(parseInt(searchParams.get('limit') ?? '8') || 8, 20)
  const sectionParam = searchParams.get('section') ?? 'home'
  const section: Section =
    sectionParam === 'market' || sectionParam === 'services' || sectionParam === 'business'
      ? sectionParam
      : 'home'

  const supabase = await createClient()

  if (q.length < 2) {
    const filtered =
      section === 'home'
        ? TRENDING
        : TRENDING.filter((t) => t.section === section)
    return Response.json(
      { type: 'trending', results: filtered },
      { headers: { 'Cache-Control': 'public, s-maxage=60, stale-while-revalidate=300' } }
    )
  }

  try {
    const listingsLimit = section === 'home' ? Math.ceil(limit / 2) : section === 'market' ? limit : 0
    const servicesLimit = section === 'home' ? 2 : section === 'services' ? limit : 0
    const businessLimit = section === 'home' ? 2 : section === 'business' ? limit : 0

    const [listingsRes, servicesRes, businessRes] = await Promise.all([
      listingsLimit > 0
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        ? (supabase as any)
            .from('listings')
            .select('id, title, category, city, slug')
            .textSearch('title', q, { type: 'websearch' })
            .eq('status', 'active')
            .limit(listingsLimit)
        : { data: [] },

      servicesLimit > 0
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        ? (supabase as any)
            .from('service_providers')
            .select('id, slug, business_name, service_category')
            .textSearch('business_name', q, { type: 'websearch' })
            .limit(servicesLimit)
        : { data: [] },

      businessLimit > 0
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        ? (supabase as any)
            .from('business_profiles')
            .select('id, business_name, category, city, slug')
            .textSearch('business_name', q, { type: 'websearch' })
            .limit(businessLimit)
        : { data: [] },
    ])

    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const results = [
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      ...(listingsRes.data ?? []).map((l: any) => ({
        id: l.id,
        label: l.title,
        sublabel: `${l.category} · ${l.city}`,
        section: 'market' as const,
        href: `/listing/${l.slug || l.id}`,
      })),
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      ...(servicesRes.data ?? []).map((s: any) => ({
        id: s.id,
        label: s.business_name,
        sublabel: s.service_category ?? 'Service Provider',
        section: 'services' as const,
        href: `/provider/${s.slug}`,
      })),
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      ...(businessRes.data ?? []).map((b: any) => ({
        id: b.id,
        label: b.business_name,
        sublabel: `${b.category ?? 'Business'} · ${b.city ?? ''}`.replace(/ · $/, ''),
        section: 'business' as const,
        href: `/business/${b.city}/${b.slug}`,
      })),
    ]

    const categories = getCategoryMatches(q, section)

    return Response.json(
      { type: 'results', query: q, results, categories, totalFound: results.length },
      { headers: { 'Cache-Control': 'public, s-maxage=60, stale-while-revalidate=300' } }
    )
  } catch {
    return Response.json(
      { type: 'results', query: q, results: [], categories: [], totalFound: 0 },
      { headers: { 'Cache-Control': 'no-store' } }
    )
  }
}
