# Oakkart — Forms Module
**Post listing, registration, lead forms**

---

## Post Listing Form Architecture

Multi-step form at `app/(public)/post/page.tsx` (client component).
Requires auth — middleware redirects to `/login?redirect=/post` if unauthenticated.

### Steps

| Step | Component | Route |
|------|-----------|-------|
| 1 | `StepCategory` | Choose category + subcategory |
| 2 | `StepDetails` | Title, condition, price, description, dynamic fields |
| 3 | `StepPhotos` | Up to 10 photos, compressed with browser-image-compression |
| 4 | `StepLocation` | City, area, optional pincode; optional geolocation detect |
| 5 | `StepSuccess` | Success screen with next actions |

### Form State Type

```typescript
// lib/types/post.ts
interface PostListingFormData {
  category: string
  subcategory: string
  title: string
  description: string
  condition: 'new' | 'like_new' | 'good' | 'fair'
  price: number
  is_negotiable: boolean
  is_free: boolean
  dynamic_fields: Record<string, string | number | boolean>
  photos: PhotoItem[]  // { file: File, preview: string }
  city: string
  area: string
  pincode: string
}
```

### Session Storage Draft Persistence

```typescript
const DRAFT_KEY = 'post-listing-draft'
// Save on every step advance (excluding File objects — not serializable)
sessionStorage.setItem(DRAFT_KEY, JSON.stringify({ ...data, photos: [] }))
// Load on mount
const saved = JSON.parse(sessionStorage.getItem(DRAFT_KEY) ?? '{}')
// Clear on successful submit
sessionStorage.removeItem(DRAFT_KEY)
```

---

## Dynamic Category Form Fields

Config in `lib/constants/dynamicFields.ts`. When category changes, show these fields:

```typescript
import { DYNAMIC_FIELDS, POSTING_CATEGORIES } from '@/lib/constants/dynamicFields'

// DYNAMIC_FIELDS: Record<categorySlug, DynamicField[]>
// DynamicField: { key, label, type: 'pills'|'select'|'toggle'|'text'|'number', options? }

// POSTING_CATEGORIES: PostingCategory[] with value, label, color, subs[]
```

Available categories: `furniture`, `mobiles`, `electronics`, `vehicles`, `property`, `books`, `fashion`, `sports`, `pets`, `other`

---

## Form Validation (StepDetails)

Uses `react-hook-form` + `zod` resolver:

```typescript
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'

const schema = z.object({
  title: z.string().min(5).max(75),
  description: z.string().min(10).max(4096),
  condition: z.enum(['new', 'like_new', 'good', 'fair']),
  price: z.number().min(0).max(99999999),
  is_negotiable: z.boolean(),
  is_free: z.boolean(),
})

const { register, handleSubmit, watch, setValue, formState: { errors } } = useForm({
  resolver: zodResolver(schema),
  defaultValues: { ... }
})
```

---

## Form Validation Rules

```typescript
// Title
minLength: 5, maxLength: 75
// Show live character counter: watch('title')?.length

// Description  
minLength: 10, maxLength: 4096

// Price
min: 0 (0 = free listing)
max: 99999999
// Indian format display while typing

// Phone
pattern: /^[6-9]\d{9}$/ // Indian mobile
// Auto-format: no spaces, no +91 in input

// Photos
required: at least 1
max: 10 (free)
maxSize: 5MB per photo
formats: jpg, jpeg, png, heic, webp
```

---

## Photo Upload UX

`components/post/StepPhotos.tsx`:
- Grid of squares, first empty slot = "Add Photo" upload trigger
- First image labelled "Cover"
- Tap X button to remove (with `URL.revokeObjectURL` cleanup)
- Client-side compression via `browser-image-compression` (0.5MB, 1200px max)
- Capped at 10 photos; upgrade banner shown at limit
- `<img src={preview}>` for instant preview — use `// eslint-disable-next-line @next/next/no-img-element`

---

## Supabase Storage Upload Pattern

```typescript
// In post/page.tsx handleSubmit
const { data: uploadData, error } = await supabase.storage
  .from('listing-images')
  .upload(`${user.id}/${Date.now()}-${shortId}.${ext}`, file)

const { data: { publicUrl } } = supabase.storage
  .from('listing-images')
  .getPublicUrl(uploadData.path)
```

Bucket: `listing-images` (public). See `supabase/migrations/003_storage.sql` for policies.

---

## Listing DB Insert

```typescript
// eslint-disable-next-line @typescript-eslint/no-explicit-any
const { data: listing, error } = await (supabase as any)
  .from('listings')
  .insert({
    seller_id: user.id,
    title, slug, description,
    category, subcategory, condition,
    price: is_free ? 0 : price,
    is_negotiable, is_free,
    photos: photoUrls,  // string[] of Supabase Storage public URLs
    city: city.toLowerCase(),
    area, dynamic_fields,
    status: 'pending',  // needs admin approval before 'active'
    whatsapp,           // from users.phone, stripped of +91
  })
  .select('id')
  .single()
```

---

## Progress Bar Component

`components/post/PostProgressBar.tsx`:
- 4 step labels: Category, Details, Photos, Location
- Animated progress track (`transition-all duration-300`)
- Step X of 4 indicator

---

## Lead Capture Form (Inline on Browse Pages)

```tsx
// Appears every 8 listings (controlled in ListingGrid.tsx)
// Simple, non-intrusive
// 2 fields max: WhatsApp + requirement (textarea)
// "Send Request" → stores in leads table
// No login required to post a requirement
```
