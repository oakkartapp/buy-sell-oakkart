# Oakkart — Services Module
**Provider accounts, service packages, /services section**

---

## Overview

The Services section lets local tradespeople and professionals list their services.
- Geographic model: **area-scoped** (neighbourhood/city level, not national)
- Entry point: `/services` browse, `/services/[category]` category pages
- Provider registration: `/register/provider` → `/dashboard/provider/setup`
- Public profile: `/provider/[slug]`

---

## Database Tables

```sql
service_providers
  id, user_id (UNIQUE), slug, business_name, service_category,
  service_types text[], about, city, areas_served text[],
  whatsapp, availability_text, is_instant_available boolean,
  price_range_min, price_range_max, warranty_text,
  is_verified boolean, is_active boolean, created_at

service_packages
  id, provider_id, name, description, what_is_included,
  service_type varchar(100), price decimal(10,2),
  tier varchar(50) DEFAULT 'standard',
  original_price decimal(10,2), is_most_booked boolean DEFAULT false,
  display_order int DEFAULT 0, is_available boolean DEFAULT true,
  created_at
  -- IMPORTANT: column names were fixed in migration 007
  -- Old names: service_name, what_included, category → now: name, what_is_included, service_type
```

---

## Provider Registration Flow

```
Not logged in → /register/provider → marketing page
Logged in, no provider profile → /register/provider → 1-click activate → /dashboard/provider/setup
Logged in, has provider profile → /register/provider → redirect /dashboard/provider/setup
```

Activation: calls `activateProviderProfile(userId, name, city)` from `lib/profiles/activateProfile.ts`
Sets `has_provider_profile = true` on users table via DB trigger (sync_provider_flags).

---

## Provider Dashboard Routes

```
/dashboard?tab=provider          → ProviderDashboard overview
/dashboard/provider/setup        → Initial 3-step setup form
/dashboard/provider/profile      → Edit existing profile (3 tabs: Service Info, Location, Portfolio)
/dashboard/provider/packages     → CRUD for service packages
```

---

## Server Actions: app/actions/providers.ts

```typescript
// All actions: 'use server', auth check, ownership check via getProviderIdForUser()
getProviderIdForUser(supabase, userId): string | null
updateProviderProfile(data: ProviderProfileUpdate): ActionResult
createPackage(data: PackageCreate): ActionResult
updatePackage({ packageId, ...data }): ActionResult     // verifies provider_id = user's provider
deletePackage(packageId): ActionResult                   // soft delete: is_available = false
```

**Ownership pattern** — always used before any mutation:
```typescript
const providerId = await getProviderIdForUser(supabase, user.id)
if (!providerId) return { success: false, error: 'Provider profile not found' }
// then .eq('provider_id', providerId) on the query
```

---

## Setup Form (3 Steps)

`app/(dashboard)/dashboard/provider/setup/page.tsx`

- Step 1: Service category (SERVICE_CATEGORIES pills), service types (chips), about (min 50 chars)
- Step 2: City pills, areas served (SERVICE_AREAS_MUMBAI chips), WhatsApp, availability, instant toggle
- Step 3: Price range (min/max), warranty text, verification info panel

On submit: calls `updateProviderProfile()`, redirects to `/dashboard?tab=provider`

---

## Package Tiers

```typescript
// tier values used in service_packages.tier
'basic' | 'standard' | 'premium'
```

Packages with `is_available = false` are soft-deleted — never actually DELETE from DB.

---

## Section Header Accent

Services pages get `border-b-2 border-indigo-400` in the Header.
SmartSearchBar placeholder: "Search plumber, AC repair, salon..."
HeaderAuthSection CTA on /services:
- If isProvider → `/dashboard/provider/setup`
- If not provider → `/register/provider`

---

## Geographic Scope

Services are **city/area scoped**. SmartSearchBar on /services pages includes `&city=` param in search URLs.
Suggestions API: `servicesLimit = section === 'services' ? limit : (section === 'home' ? 2 : 0)`
