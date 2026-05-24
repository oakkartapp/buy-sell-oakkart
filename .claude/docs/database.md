# Oakkart — Database Module
**Supabase + PostgreSQL instructions for Claude Code**

---

## Connection Setup
```typescript
// Server component (async)
import { createClient } from '@/lib/supabase/server'
const supabase = await createClient()

// Client component (browser)
import { createClient } from '@/lib/supabase/client'
const supabase = createClient()

// Never import server client in client components
// Never import client in server components
```

---

## All 15 Tables — Quick Reference

```
users              → All platform users (buyer/seller/business/admin)
seller_profiles    → Individual seller profiles + subscription
business_profiles  → Business storefronts (B2B section)
service_providers  → Service provider profiles
listings           → Buy/sell listings (Market section)
products           → B2B product catalog items
categories         → Category + subcategory tree
cities             → Supported cities + areas
leads              → Buyer requirements / RFQ
reviews            → Ratings and reviews
subscriptions      → Razorpay subscription records
featured_payments  → One-time boost payments
saved_listings     → User wishlists
reports            → Reported listings
page_views         → Analytics tracking
```

---

## Standard Query Patterns

### Fetch active listings (browse page)
```typescript
const { data: listings, error } = await supabase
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
  .eq('city', city)
  .order('is_featured', { ascending: false })
  .order('published_at', { ascending: false })
  .range(offset, offset + 23)
```

### Fetch single listing with seller
```typescript
const { data: listing } = await supabase
  .from('listings')
  .select(`
    *,
    seller_profiles (
      id, display_name, is_verified, rating,
      review_count, member_since, response_rate,
      subscription_tier
    )
  `)
  .eq('id', id)
  .eq('status', 'active')
  .single()
```

### Fetch business storefront
```typescript
const { data: business } = await supabase
  .from('business_profiles')
  .select(`
    *,
    products (
      id, title, slug, photos, price, 
      price_unit, show_price, min_order_quantity
    )
  `)
  .eq('slug', slug)
  .single()
```

### Full text search
```typescript
const { data } = await supabase
  .from('listings')
  .select('id, title, slug, price, photos, city, area')
  .textSearch('title', query, {
    type: 'websearch',
    config: 'english'
  })
  .eq('status', 'active')
  .limit(24)
```

### Increment view count
```typescript
await supabase.rpc('increment_views', { listing_id: id })
// Create this RPC function in Supabase SQL editor
```

---

## Row Level Security (RLS) Rules

```
listings:
  SELECT → anyone (status = active)
  INSERT → authenticated users only
  UPDATE → owner only (user_id = auth.uid())
  DELETE → owner only

business_profiles:
  SELECT → anyone
  INSERT → authenticated users only
  UPDATE → owner only

reviews:
  SELECT → anyone
  INSERT → authenticated users only (one per target)
  UPDATE → never
  DELETE → admin only
```

---

## Enum Values Reference

```typescript
// User types
type UserType = 'buyer' | 'seller' | 'business' | 'admin'

// Listing status
type ListingStatus = 'pending' | 'active' | 'sold' | 'expired' | 'rejected'

// Listing condition
type Condition = 'new' | 'like_new' | 'good' | 'fair'

// Subscription tiers
type SellerTier = 'free' | 'basic' | 'pro'
type BusinessTier = 'free' | 'basic' | 'pro' | 'premium'

// Lead status
type LeadStatus = 'open' | 'in_progress' | 'closed'

// Lead type
type LeadType = 'market' | 'service' | 'business'
```

---

## Never Do These
```typescript
// ❌ Never expose service role key to client
const supabase = createClient(url, SERVICE_ROLE_KEY) // NEVER

// ❌ Never skip error handling
const { data } = await supabase.from('listings').select() // missing error

// ✅ Always handle errors
const { data, error } = await supabase.from('listings').select()
if (error) throw new Error(error.message)

// ❌ Never fetch all columns when you need a few
.select('*') // expensive

// ✅ Select only what you need
.select('id, title, price, photos, city')
```

---

## Mock Data (Use During Development)
```typescript
// lib/mock/listings.ts
// Use when Supabase not yet populated
// Match exact DB schema structure
// Replace with real queries when data exists
```
