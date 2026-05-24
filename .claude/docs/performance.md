# Oakkart — Performance Module
**India 4G optimisation rules. Non-negotiable.**

---

## Core Rules

### Images — Always
```tsx
// NEVER use <img> tag directly
// ALWAYS use next/image

import Image from 'next/image'

// Listing card photo
<Image
  src={photos[0] || '/placeholder-listing.jpg'}
  alt={title}
  fill
  className="object-cover"
  sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 25vw"
  placeholder="blur"
  blurDataURL="/blur-placeholder.jpg"
/>

// Cloudinary transformation in URL:
// Original: https://res.cloudinary.com/oakkart/image/upload/v1/listings/abc.jpg
// Thumbnail: https://res.cloudinary.com/oakkart/image/upload/w_400,h_300,c_fill,q_auto,f_auto/v1/listings/abc.jpg
// Always append: q_auto,f_auto (auto quality + format = WebP on modern browsers)
```

### Loading States — Always
```tsx
// Every data-fetching page needs Suspense
import { Suspense } from 'react'
import { ListingGridSkeleton } from '@/components/listings/ListingGrid'

<Suspense fallback={<ListingGridSkeleton />}>
  <ListingGrid city={city} category={category} />
</Suspense>
```

### Lazy Loading
```tsx
// Below-fold sections — dynamic import
import dynamic from 'next/dynamic'

const SimilarListings = dynamic(
  () => import('@/components/listings/SimilarListings'),
  { loading: () => <SectionSkeleton />, ssr: false }
)
```

---

## Bundle Size Rules
```
✅ Lucide React — import only what you use
   import { MapPin, Heart, CheckCircle } from 'lucide-react'
   NOT: import * as Icons from 'lucide-react'

✅ No heavy animation libraries on mobile
   Use CSS transitions only on mobile
   Framer Motion only for desktop (media query guard)

✅ No moment.js — use date-fns (tree-shakeable)
   import { formatDistanceToNow } from 'date-fns'
```

---

## Core Web Vitals Targets
```
LCP (Largest Contentful Paint): < 2.5s on 4G
FID (First Input Delay): < 100ms
CLS (Cumulative Layout Shift): < 0.1

To achieve:
- Reserve image dimensions (width + height or fill + sized container)
- No layout shift from fonts (use font-display: swap)
- Preload hero image on homepage
- Static pages where possible (ISR with revalidate)
```

---

## Caching Strategy
```typescript
// Static pages (category/city pages) — ISR
export const revalidate = 3600 // 1 hour

// Dynamic pages (listing detail) — ISR
export const revalidate = 1800 // 30 min

// User dashboard — no cache
export const dynamic = 'force-dynamic'

// Homepage — ISR
export const revalidate = 300 // 5 min
```

---

## Mobile Performance Checklist
- [ ] Test at 375px viewport
- [ ] Test with Chrome DevTools → Network throttle "Fast 3G"
- [ ] All touch targets ≥ 44×44px
- [ ] No horizontal scroll
- [ ] Font sizes ≥ 14px (no squinting)
- [ ] Buttons reachable with thumb (bottom of screen)
- [ ] Forms have proper input types (tel, email, number)
- [ ] No popups that cover full screen on mobile
