# Oakkart — Feature Toggle System
Admin toggles modules ON/OFF from DB. No redeployment needed.

---

## Database: site_settings table

```
key         varchar(100) PRIMARY KEY
value       jsonb   (the setting payload)
description text
updated_at  timestamptz
updated_by  uuid → users(id)
```

Migration: `supabase/migrations/009_feature_toggles.sql`

RLS: Admin can read/write. Public can only SELECT.

Default seed:
```json
{ "market": true, "services": true, "business": false }
```

---

## getModuleSettings() — lib/settings/getModuleSettings.ts

- Server-only utility (uses `createClient()` from `@/lib/supabase/server`)
- Wrapped in `unstable_cache` — 60 s TTL, tag: `'module-settings'`
- Fail-open default: `{ market: true, services: true, business: false }`
- Call anywhere in Server Components or Route Handlers

```typescript
import { getModuleSettings } from '@/lib/settings/getModuleSettings'
const modules = await getModuleSettings()
```

---

## API Route — app/api/settings/modules/route.ts

- `GET /api/settings/modules` → returns `ModuleSettings` JSON
- CDN-cached with `Cache-Control: public, s-maxage=60, stale-while-revalidate=300`
- Used by Header (client component) and middleware

---

## Cache invalidation

When admin saves a toggle, `app/actions/settings.ts` calls:
```typescript
revalidateTag('module-settings')
```
This immediately busts the 60 s server cache. Users see the change within ~60 s
(CDN edge cache TTL) without any redeployment.

---

## Middleware protection — middleware.ts

Business routes redirect to `/` when `modules.business === false`:
```
/business/*
/register/business/*
/dashboard/business/*
/list-your-business
```
Fetches `/api/settings/modules` on each business-route request.
Falls back to redirect (fail closed) if the fetch errors.

---

## UI-layer hiding

| File | What is hidden |
|------|---------------|
| `components/layout/Header.tsx` | Business nav link (client fetch on mount) |
| `app/page.tsx` | ServicesSection, BusinessSection (conditional render) |
| `components/home/HeroBanner.tsx` | Business card in the expanding card row |
| `components/home/FooterSection.tsx` | "Oakkart Business" link column + "List Your Business" |
| `app/(public)/search/page.tsx` | Business tab; redirects if `?section=business` is in URL |
| `components/search/SearchSectionTabs.tsx` | Business tab filtered by `modules` prop |

---

## Admin toggle page — /admin/settings

`app/(admin)/admin/settings/page.tsx` — client component.

- Fetches `/api/settings/modules` on mount
- Renders toggle switches per module
- Shows confirm dialog before saving (2-step: click toggle → confirm/cancel)
- Calls `toggleModule(key, enabled)` server action on confirm
- Market toggle is disabled (`canDisable: false`) — market can never be turned off

---

## Hardcoded constraints

- **Market cannot be disabled** — `canDisable: false` in admin UI; no DB logic prevents it but the UI blocks it
- **Services toggle is enabled** — can be turned off via admin
- **Business starts hidden** — seed default is `false`

---

## Adding a new toggleable module

1. Add the key to `ModuleSettings` interface in `lib/settings/getModuleSettings.ts`
2. Update the seed in `009_feature_toggles.sql` (or run a one-off UPDATE)
3. Add the module def to `MODULE_DEFS` in `app/(admin)/admin/settings/page.tsx`
4. Guard the relevant pages/components with `modules.newKey`
