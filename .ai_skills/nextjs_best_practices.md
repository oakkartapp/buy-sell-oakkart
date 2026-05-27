# Skill: Next.js 14 Best Practices — Oakkart
**App Router patterns Claude Code must follow**

---

## Server vs Client Components

```typescript
// DEFAULT: Server Component (no directive needed)
// Use for: data fetching, static content, SEO pages
export default async function ListingsPage() {
  const listings = await getListings() // direct DB call
  return <ListingGrid listings={listings} />
}

// CLIENT: Add 'use client' only when needed
// Use for: useState, useEffect, event handlers, browser APIs
'use client'
export function SearchBar() {
  const [query, setQuery] = useState('')
  // ...
}

// RULE: Push 'use client' as far down the tree as possible
// Server component can render client components — not vice versa
```

---

## Data Fetching Patterns

```typescript
// Page-level fetch (Server Component)
export default async function Page({ params, searchParams }) {
  const { city = 'mumbai', category } = params
  const { sort = 'newest', page = '1' } = searchParams
  
  const listings = await getListings({ city, category, sort, page })
  
  return <ListingGrid listings={listings} />
}

// Parallel fetching (faster)
export default async function Page({ params }) {
  const [listing, similarListings, sellerListings] = await Promise.all([
    getListing(params.id),
    getSimilarListings(params.id),
    getSellerListings(params.sellerId),
  ])
}
```

---

## Route Groups (Our Structure)

```
app/
  (public)/   → Layout with Header + Footer, no auth
  (auth)/     → Minimal layout (just logo), no auth required
  (dashboard)/→ Layout with sidebar, auth required
  (admin)/    → Admin layout, auth + admin role required

// Each group has its own layout.tsx
// Route groups DON'T appear in URL
// /dashboard/listings NOT /(dashboard)/dashboard/listings
```

---

## Error Handling

```typescript
// app/(public)/market/error.tsx
'use client'
export default function Error({ error, reset }) {
  return (
    <div className="text-center py-20">
      <h2>Something went wrong</h2>
      <button onClick={() => reset()}>Try again</button>
    </div>
  )
}

// app/(public)/market/not-found.tsx
export default function NotFound() {
  return (
    <div className="text-center py-20">
      <h2>Page not found</h2>
      <Link href="/">Go home</Link>
    </div>
  )
}
```

---

## Loading States

```typescript
// app/(public)/market/loading.tsx
// Automatically shown by Next.js during navigation
export default function Loading() {
  return <ListingGridSkeleton />
}

// Suspense for granular loading
<Suspense fallback={<ListingGridSkeleton count={8} />}>
  <ListingGrid city={city} />
</Suspense>
```

---

## Server Actions (Forms)

```typescript
// app/actions/listings.ts
'use server'
import { createClient } from '@/lib/supabase/server'
import { revalidatePath } from 'next/cache'

export async function createListing(formData: FormData) {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  
  if (!user) throw new Error('Unauthorized')
  
  const listing = {
    title: formData.get('title') as string,
    price: Number(formData.get('price')),
    // ...
    seller_id: user.id,
    status: 'pending', // admin must approve
  }
  
  const { error } = await supabase.from('listings').insert(listing)
  if (error) throw new Error(error.message)
  
  revalidatePath('/dashboard/listings')
  redirect('/dashboard/listings')
}
```

---

## Environment Variables Pattern

```typescript
// Public (exposed to browser): NEXT_PUBLIC_ prefix
process.env.NEXT_PUBLIC_SUPABASE_URL
process.env.NEXT_PUBLIC_RAZORPAY_KEY_ID

// Private (server only): no prefix
process.env.SUPABASE_SERVICE_ROLE_KEY
process.env.RAZORPAY_KEY_SECRET

// NEVER use private vars in client components
// NEVER commit .env.local to git
```

---

## Common Mistakes To Avoid

```typescript
// ❌ Never fetch in useEffect for SEO content
useEffect(() => { fetch('/api/listings') }, []) // bad for SEO

// ✅ Fetch in Server Component
const listings = await getListings() // good for SEO

// ❌ Never use router.push for external links
router.push('https://wa.me/...') // wrong

// ✅ Use window.open or <a href>
<a href="https://wa.me/..." target="_blank" rel="noopener">

// ❌ Never use default export for layouts in route groups
// ✅ Always export default from layout.tsx

// ❌ Never mix pages router and app router patterns
// ✅ We use App Router exclusively
```
