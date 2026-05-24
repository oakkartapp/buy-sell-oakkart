# Oakkart — Seller Dashboard Module
**All dashboard pages, layout, components, and patterns**

---

## Layout Pattern

```
app/(dashboard)/layout.tsx         — Server component; wraps all dashboard pages
components/dashboard/DashboardSidebar.tsx    — Desktop sidebar (hidden lg:block)
components/dashboard/DashboardMobileNav.tsx  — Mobile bottom nav (lg:hidden, fixed)
```

The layout renders: `Header` → `DashboardSidebar` + `{children}` → `DashboardMobileNav`

`DashboardSidebar` is a client component that:
- Uses `useAuth()` for basic user/profile data
- Fetches `seller_profiles` + badge counts via client Supabase in `useEffect`
- Shows profile score bar, nav links with badges, upgrade CTA for free tier

`DashboardMobileNav` is a client component with 5 tabs + center floating Post button.

All dashboard pages use `export const dynamic = 'force-dynamic'` — no caching.

---

## Dashboard Pages

| Route | File | Type | Data source |
|-------|------|------|-------------|
| `/dashboard` | `dashboard/page.tsx` | Server | listings + leads + seller_profiles + users |
| `/dashboard/listings` | `dashboard/listings/page.tsx` | Server + Client (tabs) | listings |
| `/dashboard/leads` | `dashboard/leads/page.tsx` | Server + Client (tabs) | leads + seller_profiles |
| `/dashboard/profile` | `dashboard/profile/page.tsx` | Server + Client (ProfileTabs) | users + seller_profiles |
| `/dashboard/wishlist` | `dashboard/wishlist/page.tsx` | Server + Client | saved_listings JOIN listings |
| `/dashboard/post` | `dashboard/post/page.tsx` | — | redirect('/post') |

---

## Profile Score Calculation

```typescript
function calcProfileScore(
  profile: { name: string | null; phone: string | null } | null,
  sellerProfile: { display_name: string | null; rating: number | null; total_listings: number; review_count: number } | null
): number {
  let score = 0
  if (profile?.name) score += 20
  if (sellerProfile?.display_name) score += 10
  if (profile?.phone) score += 20         // verified phone
  if (sellerProfile?.rating) score += 10
  if ((sellerProfile?.total_listings ?? 0) > 0) score += 20
  if ((sellerProfile?.review_count ?? 0) > 0) score += 20
  return Math.min(score, 100)
}
```

Used in: `DashboardSidebar`, `ProfileCompletionWidget`, dashboard overview page.

---

## Server Action Pattern

All mutations live in `app/actions/listings.ts` and `app/actions/leads.ts`.

```typescript
'use server'

export async function markAsSold(listingId: string): Promise<void> {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) throw new Error('Unauthorized')

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const { error } = await (supabase as any)
    .from('listings')
    .update({ status: 'sold' })
    .eq('id', listingId)
    .eq('seller_id', user.id)   // always verify ownership

  if (error) throw new Error(error.message)
  revalidatePath('/dashboard/listings')
  revalidatePath('/dashboard')
}
```

Rules:
- Always verify `seller_id = user.id` on listing mutations
- Call `revalidatePath` after every mutation
- Client components call server actions via `useTransition` + `startTransition`
- Show toast feedback after every action

---

## Subscription Tier Gating

Free tier gates:
- `UpgradePrompt` component shown on overview if `subscription_tier === 'free'`
- Leads page: leads beyond index 5 are blurred (`isBlurred` prop on `LeadCard`)
- Sidebar: Upgrade CTA shown when `subscription_tier === 'free'`

```typescript
// Lead blur pattern
{leads.map((lead, index) => (
  <LeadCard
    key={lead.id}
    lead={lead}
    isBlurred={subscription === 'free' && index >= 5}
  />
))}
```

---

## Key Components

```
components/dashboard/
  ListingStatusBadge.tsx    — Status pill (active/pending/sold/expired/rejected)
  ListingActionsMenu.tsx    — 3-dot dropdown: edit/sold/boost/renew/share/delete
  ListingsFilterTabs.tsx    — Client tabs that filter listings by status
  ProfileCompletionWidget.tsx — Circular progress + pending steps list
  QuickStatsRow.tsx         — 4-stat grid (listings/views/leads/score)
  RecentListings.tsx        — Last 3 listings with status + actions
  RecentLeads.tsx           — Last 3 leads with WhatsApp reply button
  UpgradePrompt.tsx         — Gradient CTA for free-tier users
  LeadCard.tsx              — Full lead card with blur support + archive
```

---

## Supabase Query Notes

`seller_profiles.avatar_url` does NOT exist — avatar is in `users.avatar_url`.

For badge counts in sidebar, use `{ count: 'exact', head: true }`:
```typescript
(supabase as any)
  .from('listings')
  .select('id', { count: 'exact', head: true })
  .eq('seller_id', user.id)
  .eq('status', 'pending')
// result.count gives the number
```

For leads matched to a seller:
```typescript
.contains('matched_providers', [user.id])
```
