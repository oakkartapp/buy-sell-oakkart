# Oakkart — One Account Multiple Profiles
**Philosophy, activation flow, ProfileSwitcher, tab routing**

---

## Core Philosophy

One phone login. Multiple profiles activated on demand.
The same user can simultaneously be:
- A **buyer** (default — everyone starts here)
- A **seller** (activates seller_profiles row)
- A **service provider** (activates service_providers row)
- A **business** (activates business_profiles row)

`user_type` column is only used for admin gates. All profile checks use `has_*` boolean flags.

---

## Database Flags

```sql
-- users table
has_seller_profile   boolean DEFAULT false
has_provider_profile boolean DEFAULT false
has_business_profile boolean DEFAULT false
```

These flags are kept in sync by DB triggers (`sync_seller_flags`, `sync_provider_flags`, `sync_business_flags`)
that fire ON INSERT to the respective profile tables and SET the flag to true on the users row.

---

## Activation Functions

`lib/profiles/activateProfile.ts` — server actions:

```typescript
activateSellerProfile(userId, name, city)   → upserts seller_profiles, sets has_seller_profile=true
activateProviderProfile(userId, name, city) → upserts service_providers, sets has_provider_profile=true
activateBusinessProfile(userId, name, city) → upserts business_profiles, sets has_business_profile=true
```

All use `onConflict: 'user_id'` so re-calling is safe (idempotent).
All call `revalidatePath('/dashboard')` after success.

---

## Registration Entry Points

```
/register/provider      → service provider activation (3-state: loading / marketing / activate)
/list-your-business     → business profile activation (3-state: loading / marketing / activate)
```

3-state page pattern:
1. `loading` — spinner while checking auth
2. `not_logged_in` — marketing page with feature list, Login CTA → `/login?redirect={path}`
3. `activate` — one-click activation button → redirects to dashboard setup on success
4. `already_{type}` — immediately redirects to setup page (router.replace)

---

## Dashboard Tab Routing

URL: `/dashboard?tab=seller` | `/dashboard?tab=provider` | `/dashboard?tab=business`
(no tab param = buyer view)

```typescript
// app/(dashboard)/dashboard/page.tsx — server component
type Props = { searchParams: { tab?: string } }

// Active profile priority:
// requested tab (if user has that profile) → provider → seller → business → buyer
```

Tab switching: `router.push('/dashboard?tab=${type}')` — bookmarkable URLs, no client state.

### Sidebar / Mobile Nav

Both `DashboardSidebar` and `DashboardMobileNav` use `useSearchParams()` to read `?tab=`.
Active link detection checks both `pathname.startsWith(href)` AND `?tab=` query param.

---

## ProfileSwitcher Component

`components/dashboard/ProfileSwitcher.tsx`

Always rendered at the top of `/dashboard`. Shows tabs for each activated profile + "add" pills for inactive ones.

Tab colors:
- buyer → `bg-gray-800`
- seller → `bg-amber-500`
- provider → `bg-indigo-600`
- business → `bg-teal-600`

Inactive profile → dashed border pill with `+` icon → opens inline ActivateModal.
After provider activation → redirect `/dashboard/provider/setup`
After business activation → redirect `/dashboard/business/setup`
After seller activation → `router.push('/dashboard?tab=seller')`

---

## useAuth Hook Flags

```typescript
const {
  isProvider,          // = has_provider_profile
  hasSellerProfile,    // = has_seller_profile
  hasProviderProfile,  // = has_provider_profile
  hasBusinessProfile,  // = has_business_profile
} = useAuth()
```

The profile query in useAuth selects:
`id, name, city, user_type, phone, has_seller_profile, has_provider_profile, has_business_profile`

---

## Geographic Model

| Section  | Scope         | City param in search? |
|----------|---------------|-----------------------|
| Market   | City-scoped   | Yes (`&city=`)        |
| Services | Area-scoped   | Yes (`&city=`)        |
| Business | National      | No                    |

SmartSearchBar `getSectionBase()`:
```typescript
if (section === 'market') return '/market'
if (section === 'services') return '/services'
if (section === 'business') return '/business'
return '/search'
```

Business searches never include `cityParam` (national scope).

---

## Section Header Accents

| Section   | Border class                    | CTA (logged in)            | CTA (not logged in) |
|-----------|---------------------------------|----------------------------|---------------------|
| home      | `border-b border-gray-100`      | `+ Post Free`              | Login               |
| market    | `border-b-2 border-amber-400`   | `+ Post Free`              | Login               |
| services  | `border-b-2 border-indigo-400`  | `+ List Service`           | Login               |
| business  | `border-b-2 border-teal-400`    | `+ List Business`          | Login               |

CTA href for services: `isProvider ? /dashboard/provider/setup : /register/provider`
CTA href for business: `hasBusinessProfile ? /dashboard/business/setup : /list-your-business`
