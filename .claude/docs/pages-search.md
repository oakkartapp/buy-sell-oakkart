# Oakkart — Search Module
**Search page, SmartSearchBar API, and Post Requirement form**

---

## URL Structure

```
/search                             → all sections, no query
/search?q=sofa                      → all sections
/search?q=sofa&section=market       → market only
/search?q=plumber&section=services  → services only
/search?q=supplier&section=business → business only
/search?q=sofa&city=mumbai          → with city filter
/search?q=sofa&category=furniture   → with category filter
/search?q=sofa&min=5000&max=20000   → with price filter
/search?q=sofa&page=2               → pagination
```

## Files

```
app/api/search/suggestions/route.ts     → GET endpoint for SmartSearchBar
components/search/SmartSearchBar.tsx    → Main search bar with dropdown
components/search/SearchResultsHeader.tsx
components/search/SearchSectionTabs.tsx
components/search/SearchEmptyState.tsx
components/search/ServicesSearchResults.tsx
components/search/BusinessSearchResults.tsx
app/(public)/search/page.tsx            → Server component, main page
app/(public)/search/SearchPageClient.tsx → Mobile filter FAB + drawer
app/(public)/post-requirement/page.tsx
app/(public)/post-requirement/PostRequirementForm.tsx
app/actions/requirements.ts             → postRequirement server action
lib/utils/debounce.ts                   → 250ms debounce for search input
```

---

## API Route — /api/search/suggestions

**GET** `/api/search/suggestions?q=<query>&limit=<n>`

Response when `q.length < 2` (trending):
```json
{
  "type": "trending",
  "results": [{ "query": "...", "category": "Market", "section": "market" }]
}
```

Response when `q.length >= 2`:
```json
{
  "type": "results",
  "query": "sofa",
  "results": [
    {
      "id": "...",
      "label": "Used Sofa",
      "sublabel": "furniture-home · Mumbai",
      "section": "market",
      "href": "/listing/used-sofa-abc123"
    }
  ],
  "categories": [{ "name": "Furniture & Home", "slug": "furniture-home", "section": "market" }],
  "totalFound": 4
}
```

Cache headers: `public, s-maxage=60, stale-while-revalidate=300`

---

## SmartSearchBar

- Located in `components/search/SmartSearchBar.tsx`
- Calls `/api/search/suggestions` with 250ms debounce
- Uses `lib/utils/debounce.ts` — no external package
- Shows trending when `q < 2 chars`, live results when `q >= 2`
- Form submit → `router.push('/search?q=...')`
- Close dropdown: outside click, Escape key, result click, form submit
- Fail silently on API error — search still navigates

---

## Search Page — /search/page.tsx

Server Component. All data fetched server-side.

**Data fetching:**
- `listings` table: full text search on `title` with `.textSearch('title', q, { type: 'websearch', config: 'english' })`
- Section counts: parallel count queries on `listings`, `service_providers`, `business_profiles`
- Pagination: 24 per page, URL-based

**Section routing (server-side):**
- `section=all` or missing → shows listings (market) + section tabs
- `section=market` → shows listings with filter sidebar
- `section=services` → renders `<ServicesSearchResults />`
- `section=business` → renders `<BusinessSearchResults />`

**FilterSidebar:** only shown on `section=all` or `section=market`

---

## SEO Decision — noindex

Search result pages are NOT indexed by Google:
```typescript
robots: { index: false, follow: true }
```

Reason: Infinite URL combinations = duplicate content risk.
Category pages (`/market/furniture`) ARE indexed — they are canonical.
Search results (`/search?q=sofa`) are NOT — they are dynamic/ephemeral.

---

## Post Requirement — /post-requirement

No auth required. Inserts into `leads` table with:
- `status: 'open'`
- `matched_providers: []`
- `lead_type: 'market'`

Server action: `app/actions/requirements.ts → postRequirement()`

Form fields: requirement_title (required), description (optional), category (required), city pills (required), budget_min/max (optional), buyer_whatsapp (required, 10 digits).

On success → shows confirmation screen with "Back to Home" button.
Empty state on /search links to `/post-requirement`.

---

## Cross-Section Search Architecture

```
User types in SmartSearchBar
  ↓ 250ms debounce
  ↓ GET /api/search/suggestions?q=...
  ↓ API queries listings + service_providers + business_profiles in parallel
  ↓ Returns grouped results with section badges
  ↓ Dropdown shows: categories → results → "Search all" footer

User submits search (Enter / button)
  ↓ router.push('/search?q=...')
  ↓ /search Server Component runs
  ↓ Queries all three tables for counts
  ↓ Queries listings (or services/business) based on ?section=
  ↓ Renders SearchSectionTabs (URL-based, shareable)
  ↓ Renders results + FilterSidebar (market) or specialist results
```
