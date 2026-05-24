# Oakkart — Listings Pages Module
**Browse, detail, search — read before writing any listing page code**

---

## File Locations

```
app/(public)/market/page.tsx                    → /market (category index)
app/(public)/market/[category]/page.tsx         → /market/electronics-appliances
app/(public)/market/[category]/[subcategory]/page.tsx
app/(public)/listing/[slug]/page.tsx            → /listing/iphone-14-pro-mumbai
app/(public)/search/page.tsx                    → /search?q=iphone&city=mumbai
```

---

## Browse Page Pattern (`/market/[category]`)

```tsx
// Always a Server Component — data fetched on server
import { createClient } from '@/lib/supabase/server'
import { Suspense } from 'react'

// Page is async, fetch data here
export default async function CategoryPage({ params, searchParams }) {
  const supabase = await createClient()
  const city = searchParams.city || 'mumbai'
  const page = Number(searchParams.page) || 1
  const offset = (page - 1) * 24

  const { data: listings } = await supabase
    .from('listings')
    .select('id, title, slug, price, is_negotiable, is_free, photos, city, area, condition, is_featured, views_count, created_at')
    .eq('status', 'active')
    .eq('city', city)
    .eq('category', params.category)
    .order('is_featured', { ascending: false })
    .order('published_at', { ascending: false })
    .range(offset, offset + 23)

  return (
    <div className="flex gap-6">
      <aside className="hidden lg:block w-72 flex-shrink-0">
        {/* FilterSidebar component */}
      </aside>
      <div className="flex-1 min-w-0">
        <Suspense fallback={<ListingGridSkeleton />}>
          <ListingGrid listings={listings ?? []} />
        </Suspense>
      </div>
    </div>
  )
}
```

---

## Listing Detail Page (`/listing/[slug]`)

```tsx
// Server Component — fetch full listing + seller info
// Must: increment view count, generate structured data, handle not found

export async function generateMetadata({ params }) {
  const listing = await getListing(params.slug)
  if (!listing) return { title: 'Listing Not Found' }
  return {
    title: `${listing.title} for sale in ${listing.city} | Oakkart`,
    description: listing.description?.slice(0, 155),
    openGraph: {
      images: listing.photos[0] ? [listing.photos[0]] : [],
    },
  }
}

export default async function ListingDetailPage({ params }) {
  const listing = await getListing(params.slug)
  if (!listing) notFound()

  // Increment view count in background
  // Use route handler or server action — don't block render

  return (
    <>
      {/* Structured data */}
      <script type="application/ld+json" dangerouslySetInnerHTML={{
        __html: JSON.stringify(buildListingSchema(listing))
      }} />
      <div className="max-w-5xl mx-auto px-4 py-6">
        <div className="grid grid-cols-1 lg:grid-cols-[1fr_380px] gap-6">
          <div>
            <PhotoGallery photos={listing.photos} />
            <ListingInfo listing={listing} />
          </div>
          <div className="lg:sticky lg:top-20 self-start">
            <SellerCard seller={listing.seller_profiles} listing={listing} />
          </div>
        </div>
      </div>
      {/* Mobile sticky CTA */}
      <MobileStickyWhatsApp listing={listing} />
    </>
  )
}
```

---

## Search Page (`/search`)

```tsx
// searchParams: q, city, category, condition, min_price, max_price, sort
// Use textSearch for full-text, fall back to .ilike for simple queries

const { data } = await supabase
  .from('listings')
  .select('id, title, slug, price, photos, city, area, condition, created_at')
  .textSearch('title', query, { type: 'websearch', config: 'english' })
  .eq('status', 'active')
  .limit(24)
```

---

## Filter Logic

```typescript
// Filters come from searchParams (URL) — always read from URL, never state
// This makes filters shareable, bookmarkable, and SEO-friendly

const filters = {
  city: searchParams.city || 'mumbai',
  category: searchParams.category || null,
  condition: searchParams.condition || null,
  min_price: searchParams.min_price ? Number(searchParams.min_price) : null,
  max_price: searchParams.max_price ? Number(searchParams.max_price) : null,
  sort: searchParams.sort || 'newest',  // newest | price_asc | price_desc
}

// Build query dynamically
let query = supabase.from('listings').select(LISTING_SELECT).eq('status', 'active')
if (filters.city) query = query.eq('city', filters.city)
if (filters.condition) query = query.eq('condition', filters.condition)
if (filters.min_price) query = query.gte('price', filters.min_price)
if (filters.max_price) query = query.lte('price', filters.max_price)
```

---

## Structured Data (JSON-LD for Listing)

```typescript
function buildListingSchema(listing) {
  return {
    '@context': 'https://schema.org',
    '@type': 'Product',
    name: listing.title,
    description: listing.description,
    image: listing.photos,
    offers: {
      '@type': 'Offer',
      price: listing.price,
      priceCurrency: 'INR',
      availability: listing.status === 'active'
        ? 'https://schema.org/InStock'
        : 'https://schema.org/SoldOut',
      url: `https://oakkart.com/listing/${listing.slug}`,
    },
    seller: {
      '@type': 'Person',
      name: listing.seller_profiles?.display_name,
    },
  }
}
```

---

## WhatsApp CTA (always use this exact format)

```typescript
const whatsappMessage = encodeURIComponent(
  `Hi, I saw your listing on Oakkart: "${listing.title}". Is it still available?`
)
const whatsappUrl = `https://wa.me/91${listing.whatsapp}?text=${whatsappMessage}`
```

---

## Never Do These
- Never show listing phone number directly — always WhatsApp
- Never render listing detail as Client Component (bad for SEO)
- Never paginate with state — always use URL `?page=2`
- Never show expired/pending listings (always `.eq('status', 'active')`)
