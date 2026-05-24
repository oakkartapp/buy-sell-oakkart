# Oakkart — Public Pages Module
**Homepage, category landing pages, static pages — read before writing**

---

## Route Map

```
app/page.tsx                          → / (homepage)
app/(public)/market/page.tsx          → /market
app/(public)/services/page.tsx        → /services
app/(public)/business/page.tsx        → /business
app/(public)/about/page.tsx           → /about
app/(public)/contact/page.tsx         → /contact
app/(public)/how-it-works/page.tsx    → /how-it-works
app/(public)/pricing/page.tsx         → /pricing
```

---

## Homepage Sections (current — redesigned May 2026)

All sections live in `components/home/`. The page is in `app/page.tsx`.
ServicesSection + BusinessSection + FooterSection are lazy-loaded via `dynamic()`.

```
1. HeroBanner        — Hero search bar, city pill, 4 section shortcut cards (white bg)
2. MarketSection     — Amber accent, C2C listings, category circles, real Supabase query
3. ServicesSection   — Indigo accent, 4 service group cards in 2×2 grid (F8F9FA bg)
4. BusinessSection   — Teal accent, 4 supplier cards in 4-col grid (white bg)
5. StatsBar          — Platform numbers: 500+ sellers, 4 cities, 10K+ listings, 31K+ members
6. SellerCTA         — Seller sign-up CTA with benefit list + stat cards
7. CitySelector      — City grid (Mumbai, Pune, Delhi, Bangalore)
8. FooterSection     — Reviews block + Blog cards + Dark main footer (replaces layout/Footer on homepage)
```

**Deleted (no longer used):** HeroSection, ThreePillars, CategoryGrid, FreshListings, OakkartPromise

## Real Data — Homepage Supabase Query

```tsx
// app/page.tsx — current working query (limit 4, passed to MarketSection)
const { data: freshListings } = await supabase
  .from('listings')
  .select(`
    id, title, slug, price, is_negotiable, is_free,
    photos, city, area, condition, is_featured,
    views_count, created_at, published_at,
    seller_profiles (
      display_name, is_verified, rating
    )
  `)
  .eq('status', 'active')
  .order('is_featured', { ascending: false })
  .order('published_at', { ascending: false })
  .limit(4)
```

---

## SEO for Public Pages

Every public page must export metadata:
```tsx
export const metadata: Metadata = {
  title: 'Buy & Sell in Mumbai | Oakkart Market',
  description: 'Find second-hand electronics, furniture, vehicles and more in Mumbai. Verified sellers, WhatsApp connect.',
  alternates: {
    canonical: 'https://oakkart.com/market',
  },
  openGraph: {
    title: 'Buy & Sell in Mumbai | Oakkart Market',
    description: '...',
    url: 'https://oakkart.com/market',
    type: 'website',
  },
}
```

---

## Category Landing Pages

```tsx
// Generate static params for all active categories
export async function generateStaticParams() {
  return MARKET_CATEGORIES.map(cat => ({ category: cat.slug }))
}

// Use revalidate for ISR (regenerate every hour)
export const revalidate = 3600
```

---

## Static Pages (About, Contact, How It Works)
- No Supabase queries needed
- Mobile-first layout
- Include FAQ schema for how-it-works
- Include LocalBusiness schema on contact page
