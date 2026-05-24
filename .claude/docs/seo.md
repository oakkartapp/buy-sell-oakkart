# Oakkart — SEO Module
**Every page must follow these rules. No exceptions.**

---

## Metadata Pattern (Every Page)

```typescript
// app/(public)/market/[category]/page.tsx
import { generateSEOMeta } from '@/lib/utils/generateSEOMeta'

export async function generateMetadata({ params }) {
  const { category, city } = params
  return {
    title: `${category} for Sale in ${city} | Buy Used ${category} — Oakkart`,
    description: `Buy and sell used ${category} in ${city}. ${count}+ verified listings from trusted local sellers. Contact directly on WhatsApp. No commission.`,
    keywords: [`${category} for sale ${city}`, `used ${category} ${city}`, `second hand ${category} ${city}`],
    openGraph: {
      title: `${category} for Sale in ${city} | Oakkart`,
      description: `Browse verified ${category} listings in ${city}`,
      url: `https://oakkart.com/market/${categorySlug}/${citySlug}`,
      siteName: 'Oakkart',
      images: [{ url: 'https://oakkart.com/og-image.jpg', width: 1200, height: 630 }],
      locale: 'en_IN',
      type: 'website',
    },
    twitter: {
      card: 'summary_large_image',
      title: `${category} for Sale in ${city} | Oakkart`,
    },
    alternates: {
      canonical: `https://oakkart.com/market/${categorySlug}/${citySlug}`,
    },
    robots: { index: true, follow: true },
  }
}
```

---

## Title Templates By Page Type

```
Homepage:
"Oakkart — Buy. Sell. Hire. Trade. Locally in Mumbai"

Category browse:
"{Category} for Sale in {City} | Buy Used {Category} — Oakkart"

Listing detail:
"{Listing Title} for Sale in {Area}, {City} | Oakkart"

Business storefront:
"{Business Name} — {Category} in {City} | Oakkart"

Service provider:
"{Provider Name} — {Service} in {City} | Oakkart"

City page:
"Buy Sell & Local Services in {City} | Oakkart"

Search results:
"'{Query}' listings in {City} | Search — Oakkart"

Post listing:
"Post Free Listing | Sell Anything in {City} — Oakkart"

Login:
"Login or Sign Up | Oakkart"
```

---

## URL Structure (SEO-Critical)

```
MARKET:
/market                                    → all listings
/market/furniture                          → category
/market/furniture/sofas                    → subcategory
/listing/wooden-sofa-andheri-mumbai-abc123 → listing detail

SERVICES:
/services                                  → all services
/services/plumber                          → service category
/provider/royal-plumbing-andheri-mumbai    → provider profile

BUSINESS:
/business                                  → all businesses
/business/furniture-manufacturer           → category
/business/mumbai/royal-furniture-traders   → storefront

CITY SEO:
/mumbai                                    → city hub
/mumbai/andheri                            → area page (phase 2)

SELLER PAGES:
/list-your-business                        → seller acquisition
/advertise                                 → advertising info
```

---

## JSON-LD Structured Data

### Listing detail page
```typescript
const structuredData = {
  '@context': 'https://schema.org',
  '@type': 'Product',
  name: listing.title,
  description: listing.description,
  image: listing.photos,
  offers: {
    '@type': 'Offer',
    price: listing.price,
    priceCurrency: 'INR',
    availability: 'https://schema.org/InStock',
    seller: {
      '@type': 'Person',
      name: listing.seller_profiles.display_name,
    },
  },
}

// In JSX:
<script
  type="application/ld+json"
  dangerouslySetInnerHTML={{ __html: JSON.stringify(structuredData) }}
/>
```

### Business profile page
```typescript
const structuredData = {
  '@context': 'https://schema.org',
  '@type': 'LocalBusiness',
  name: business.business_name,
  description: business.description,
  address: {
    '@type': 'PostalAddress',
    addressLocality: business.city,
    addressRegion: 'Maharashtra',
    addressCountry: 'IN',
  },
  telephone: business.phone,
  url: `https://oakkart.com/business/${business.city}/${business.slug}`,
}
```

### Breadcrumb (every page)
```typescript
const breadcrumbData = {
  '@context': 'https://schema.org',
  '@type': 'BreadcrumbList',
  itemListElement: [
    { '@type': 'ListItem', position: 1, name: 'Home', item: 'https://oakkart.com' },
    { '@type': 'ListItem', position: 2, name: 'Mumbai', item: 'https://oakkart.com/mumbai' },
    { '@type': 'ListItem', position: 3, name: 'Furniture', item: 'https://oakkart.com/market/furniture' },
  ],
}
```

---

## Auto-Generated SEO Text Block

Add at bottom of every category/browse page:
```tsx
<section className="mt-12 py-8 border-t border-border">
  <h2 className="font-display text-xl font-semibold text-dark mb-4">
    Buy & Sell {category} in {city}
  </h2>
  <p className="font-body text-muted text-sm leading-relaxed max-w-3xl">
    Looking for used {category} in {city}? Oakkart has {count}+ verified 
    {category} listings from trusted local sellers across {city}. Browse 
    {subcategories.join(', ')} and more. Contact sellers directly on 
    WhatsApp — no middleman, no commission. Oakkart is {city}'s most 
    trusted hyperlocal marketplace, backed by a community of 31,000+ members.
  </p>
</section>
```

---

## Related Searches (SEO + Discovery)

```tsx
<div className="flex flex-wrap gap-2 mt-4">
  {relatedSearches.map(search => (
    <Link
      key={search}
      href={`/search?q=${encodeURIComponent(search)}&city=${city}`}
      className="px-3 py-1.5 bg-white border border-border rounded-full
        font-body text-sm text-muted hover:text-primary hover:border-primary
        transition-colors duration-200"
    >
      {search}
    </Link>
  ))}
</div>

// Generate these dynamically:
// "Furniture in Andheri" | "Used Sofa Mumbai" | "Cheap Furniture Bandra"
```

---

## Sitemap (app/sitemap.ts)

```typescript
export default async function sitemap() {
  const staticPages = [
    { url: 'https://oakkart.com', lastModified: new Date(), priority: 1.0 },
    { url: 'https://oakkart.com/mumbai', priority: 0.9 },
    { url: 'https://oakkart.com/pune', priority: 0.9 },
    { url: 'https://oakkart.com/market', priority: 0.8 },
    { url: 'https://oakkart.com/services', priority: 0.8 },
    { url: 'https://oakkart.com/business', priority: 0.8 },
  ]

  // Dynamic listing pages from Supabase
  const listings = await getActiveListings()
  const listingPages = listings.map(l => ({
    url: `https://oakkart.com/listing/${l.slug}-${l.id}`,
    lastModified: new Date(l.published_at),
    priority: 0.6,
  }))

  return [...staticPages, ...listingPages]
}
```

---

## robots.txt (app/robots.ts)

```typescript
export default function robots() {
  return {
    rules: { allow: '/', disallow: ['/admin/', '/dashboard/', '/api/'] },
    sitemap: 'https://oakkart.com/sitemap.xml',
  }
}
```

---

## Day 1 SEO Checklist
- [ ] Google Search Console — add oakkart.com
- [ ] Submit sitemap.xml to Search Console
- [ ] Google Analytics 4 — tracking code in layout.tsx
- [ ] Apply for Google AdSense
- [ ] Verify all pages have unique title + description
- [ ] Test structured data: search.google.com/test/rich-results
- [ ] Check mobile usability in Search Console
