# Oakkart — Data Constants Module
**Cities, categories, plans — static data used throughout the app**

---

## Files

```
lib/constants/cities.ts      → Cities + area lists
lib/constants/categories.ts  → Full category tree (market/services/business)
lib/constants/plans.ts       → Subscription plan pricing
```

---

## Cities

```typescript
import { CITIES, CITY_MAP } from '@/lib/constants/cities'

// List for dropdown
CITIES.forEach(city => city.name)  // Mumbai, Pune, Delhi, Bangalore

// Lookup by slug
CITY_MAP['mumbai'].areas  // ['Andheri West', 'Bandra', 'Juhu', ...]
```

Available cities: mumbai, pune, delhi, bangalore (8 total in DB, 4 with area lists)

---

## Categories

```typescript
import {
  MARKET_CATEGORIES,
  SERVICES_CATEGORIES,
  BUSINESS_CATEGORIES
} from '@/lib/constants/categories'

// Each category has:
// { name, slug, icon, subcategories: [{ name, slug }] }

// Get category by slug
const cat = MARKET_CATEGORIES.find(c => c.slug === params.category)
```

Market slugs: electronics-appliances, furniture-home, vehicles, books-education, fashion, sports-hobbies, property, other

Services slugs: home-services, move-relocate, education-tutoring, beauty-wellness, events-occasions, professional-services, vehicle-services

Business slugs: manufacturing-industrial, wholesale-distribution, food-beverage, garments-textile, import-export

---

## Subscription Plans

```typescript
import { SELLER_PLANS, SERVICE_PLANS, BUSINESS_PLANS } from '@/lib/constants/plans'

// Seller: free / ₹299 basic / ₹599 pro
// Service: free / ₹499 basic / ₹999 pro
// Business: free / ₹999 basic / ₹1999 pro / ₹3499 premium
```

---

## DB vs Constants

Some data is in both DB (categories, cities tables) and constants files.
- Use **constants** for: nav menus, filter UI, static category pages (fast, no DB round trip)
- Use **DB** for: dynamic counts, admin-editable categories, future city expansion

---

## Supabase any-cast Pattern (Intentional)

All Supabase client queries throughout the codebase use `(supabase as any)` before `.from()`:

```typescript
const { data, error } = await (supabase as any)
  .from('listings')
  .insert({ ... })
  .select('id')
  .single()
```

**Why:** The generated `lib/types/database.ts` creates circular type references that break TypeScript's ability to infer query return types when using the fully-typed `SupabaseClient<Database>`. This is a known limitation of the Supabase type generator with complex schemas.

**This is intentional. Do not attempt to fix the underlying type.**

All queries remain type-safe through the custom interfaces in `lib/types/index.ts` — cast the result explicitly after the query if needed. The `eslint-disable-next-line @typescript-eslint/no-explicit-any` comment is not needed since this is a project-wide accepted pattern.
