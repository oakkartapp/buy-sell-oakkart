# Oakkart — Business Module
**Business directory, storefronts, onboarding, and dashboard differentiation**

---

## Business vs Seller — Critical Distinction

| | Seller (`user_type = 'seller'`) | Business (`user_type = 'business'`) |
|---|---|---|
| Profile table | `seller_profiles` | `business_profiles` |
| Purpose | Individual buy/sell (Market section) | B2B trade directory |
| Listing type | `listings` table | `products` table |
| Dashboard nav | Listings, Leads, Saved | Profile, Products, Enquiries |
| Public page | None (listing cards only) | `/business/[category]/[slug]` |
| Subscription tiers | free / basic / pro | free / basic / pro / premium |

**Never create `seller_profiles` rows for business users.** Business registration creates `business_profiles` only.

---

## Registration Flow (business user_type)

```
Phone → OTP → Profile (Step 3) → completeProfile()
  ↓
  Creates: users row (user_type = 'business')
  Creates: seller_profiles row (for marketplace access)
  Creates: business_profiles row (slug = generateSlug(name) + '-' + userId.slice(0,6))
  ↓
  Redirects to: /dashboard/business/setup  ← NOT to /dashboard
```

After setup page is submitted → redirects to `/dashboard`.

If a business user's `business_profiles` row has no `description` + `whatsapp`, they are considered **setup-incomplete** and shown a warning banner on their dashboard.

---

## Business Onboarding (/dashboard/business/setup)

`app/(dashboard)/dashboard/business/setup/page.tsx` — client component

3-step form:
1. **Business Details** — name, type (from BUSINESS_TYPES), category (from BUSINESS_CATEGORIES), tagline, description (min 50 chars)
2. **Contact & Location** — WhatsApp (required), phone, website, city, areas_served, address, established_year
3. **Verification** (optional, can skip) — GST number + verify button, is_export_ready toggle

Calls server action: `app/actions/business.ts → saveBusinessSetup(data)`

GST verification is simulated (shows `pending` in DB). Real verification done in admin panel (Module 9).

---

## Dashboard Differentiation

`app/(dashboard)/dashboard/page.tsx` routes by `user_type`:

```typescript
if (userType === 'buyer')    → BuyerDashboard (saved count, quick actions)
if (userType === 'business') → BusinessDashboard (profile views, enquiries, products)
else                         → SellerDashboard (listings, leads, stats)
```

Components:
- `components/dashboard/SellerDashboard.tsx`
- `components/dashboard/BuyerDashboard.tsx`
- `components/dashboard/BusinessDashboard.tsx`

---

## Business Sidebar Nav

`DashboardSidebar.tsx` uses `isBusiness = profile?.user_type === 'business'`:

```
Business nav: Overview | My Profile | Products | Enquiries | Subscription
Seller nav:   Overview | My Listings | Leads | Saved | Profile
Buyer nav:    Overview | Saved | Profile
```

Same pattern in `DashboardMobileNav.tsx`.

---

## Business Profile Score (business-specific)

Different from seller profile score:

```typescript
function calcBusinessScore(p: BusinessProfileData): number {
  let score = 0
  if (p.business_name) score += 20
  if (p.description)   score += 20
  if (p.whatsapp)      score += 20
  if (p.gst_number)    score += 20
  if (p.logo_url)      score += 10
  if (p.review_count > 0) score += 10
  return Math.min(score, 100)
}
```

---

## Public Business Pages

Already built (not placeholders):

| Route | File | Status |
|-------|------|--------|
| `/business` | `app/(public)/business/page.tsx` | ✅ Full directory |
| `/business/[category]` | `app/(public)/business/[category]/page.tsx` | ✅ Category filter |
| `/business/[category]/[slug]` | `app/(public)/business/[category]/[slug]/page.tsx` | ✅ Full storefront |

The `[category]` segment in the URL doubles as city slug in some queries — check `params.category` vs `params.slug` when editing these pages.

---

## Supabase Query Notes (business)

```typescript
// Fetch business profile (all critical fields)
(supabase as any)
  .from('business_profiles')
  .select('id, slug, business_name, category, description, whatsapp, logo_url, gst_number, is_export_ready, is_verified, subscription_tier, views_count, review_count')
  .eq('user_id', user.id)
  .maybeSingle()

// Count active products
(supabase as any)
  .from('products')
  .select('id', { count: 'exact', head: true })
  .eq('business_id', businessId)
  .eq('status', 'active')

// Count enquiries (leads matched to business)
(supabase as any)
  .from('leads')
  .select('id', { count: 'exact', head: true })
  .contains('matched_providers', [user.id])
  .eq('status', 'open')
```

---

## Constants

`lib/constants/business.ts` exports:
- `BUSINESS_CATEGORIES: BusinessCategory[]` — 8 categories with icon + color
- `BUSINESS_TYPES: string[]` — 7 types (Manufacturer, Wholesaler, etc.)
- `BUSINESS_AREAS_MUMBAI: string[]` — Mumbai-specific areas
- `BUSINESS_SIZE_FILTERS` — for browse page filters

---

## Future: OakkartB2B

No product catalog on current business profiles (only `products` table entries).
Full B2B storefront with quotation system, order management = future OakkartB2B product.
Do not build RFQ system or order flows here.
