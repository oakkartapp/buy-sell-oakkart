# Oakkart — Claude Code Master Index
**Read this file first. Then navigate to the relevant module doc.**

---

## What Is Oakkart?
Hyperlocal commerce platform for Indian cities (Mumbai, Pune, Delhi, Bangalore).
Three sections: Market (buy/sell) | Services (local hiring) | Business (B2B trade)
Website: oakkart.com | Stack: Next.js 14 + TypeScript + Supabase + Tailwind

---

## Module Index — Go Here For Specific Instructions

| You are working on...          | Read this file                    |
|-------------------------------|-----------------------------------|
| Project setup / config        | `.claude/docs/architecture.md`    |
| Database / Supabase queries   | `.claude/docs/database.md`        |
| Homepage / landing pages      | `.claude/docs/pages-public.md`    |
| Listing detail / browse pages | `.claude/docs/pages-listings.md`  |
| Search page / SmartSearchBar  | `.claude/docs/pages-search.md`    |
| Seller dashboard              | `.claude/docs/pages-dashboard.md` |
| Business storefronts          | `.claude/docs/pages-business.md`  |
| Services / provider accounts  | `.claude/docs/pages-services.md`  |
| Multi-profile system          | `.claude/docs/multi-profile.md`   |
| Admin panel                   | `.claude/docs/pages-admin.md`     |
| Feature toggles / site_settings | `.claude/docs/feature-toggles.md` |
| Trust & Safety system         | `.claude/docs/trust-system.md`    |
| Authentication / OTP login    | `.claude/docs/auth.md`            |
| Payments / Razorpay           | `.claude/docs/payments.md`        |
| SEO / metadata / sitemap      | `.claude/docs/seo.md`             |
| Design system / components    | `.claude/docs/design-system.md`   |
| Forms / post listing          | `.claude/docs/forms.md`           |
| Lead generation system        | `.claude/docs/leads.md`           |
| Image upload / Cloudinary     | `.claude/docs/images.md`          |
| Categories / cities data      | `.claude/docs/data.md`            |
| Performance / optimization    | `.claude/docs/performance.md`     |
| Deployment / environment      | `.claude/docs/deployment.md`      |

---

## Critical Rules — Always Apply (Never Ignore)

### Tech Stack (Do Not Change)
- Framework: Next.js 14, App Router, TypeScript strict
- Styling: Tailwind CSS only (no MUI, Chakra, shadcn)
- Icons: Lucide React only
- Database: Supabase (PostgreSQL + RLS)
- Hosting: Vercel
- Payments: Razorpay
- Images: Cloudinary

### Design System (Always Use These)
```
Colors:
  Primary:  #1A6B3C  (green — trust, local)
  Accent:   #F59E0B  (amber — commerce, energy)
  Surface:  #FAFAF8  (warm white background)
  Dark:     #111827  (headings, body text)
  Muted:    #6B7280  (secondary text)
  Success:  #10B981  (verified badges)
  Error:    #EF4444  (alerts)
  Border:   #E5E7EB  (card borders)

Fonts:
  Headings: Sora (var: --font-sora)
  Body:     DM Sans (var: --font-dm-sans)
  Prices:   JetBrains Mono (var: --font-mono)

Spacing: 8px base grid
Radius: 8px cards | 12px buttons | 999px pills
```

### India-Specific Rules (Always Apply)
- Price format: ₹15,000 not ₹15000 (Indian numbering)
- Large prices: ₹1,50,000 not ₹150,000
- Primary contact: WhatsApp button (not email, not phone)
- Mobile-first: design for 375px screen first
- Touch targets: minimum 44×44px
- Performance: works on 4G speeds

### Code Quality Rules
- No `any` TypeScript types — ever
- No hardcoded API keys — always process.env
- Every async page needs Suspense + skeleton loader
- Every page needs proper metadata export
- One H1 per page maximum
- Semantic HTML: main, section, article, nav, header, footer
- Alt text on every image

### WhatsApp Link Format
```
https://wa.me/91{phone}?text={encodedMessage}
Message: "Hi, I saw your listing on Oakkart: {title}. Is it still available?"
Always encodeURIComponent() the message
```

### Price Formatting
```typescript
// Always use formatPrice utility
import { formatPrice } from '@/lib/utils/formatPrice'
formatPrice(15000)   // → "₹15,000"
formatPrice(150000)  // → "₹1,50,000"
formatPrice(0)       // → "FREE"
```

---

## Project Structure Quick Reference
```
app/
  (public)/     → No auth required pages
  (auth)/       → Login, register
  (dashboard)/  → Seller/buyer dashboard (auth required)
  (admin)/      → Admin only (auth + role required)

components/
  ui/           → Primitive components (Button, Badge, Input)
  listings/     → Listing-specific components
  sellers/      → Seller profile components
  business/     → Business storefront components
  services/     → Services section components
  layout/       → Header, Footer, Nav
  search/       → Search, filters, results
  home/         → Homepage sections
  leads/        → Lead capture forms
  monetization/ → Subscription, boost, ads

lib/
  supabase/     → client.ts, server.ts, middleware.ts
  utils/        → formatPrice, formatDate, generateSlug, etc.
  constants/    → cities.ts, categories.ts, plans.ts
  types/        → database.ts, index.ts

.claude/docs/   → Module-specific instructions (you are here)
.ai_skills/     → Reusable coding skills
```

---

## Current Build Status
- [x] Week 1: Foundation, config, database schema, homepage
- [x] Supabase connected (lhqucjxgkintwrqwohau.supabase.co), migration 001 applied
- [x] Full audit complete — security (C1–C4), code quality (H1–H7), SEO (M1–M12), low (L1–L5) all fixed
- [x] migration 002_security_fixes.sql applied (SQL injection fix, RLS on service_packages/products/leads, performance indexes)
- [x] Homepage fully redesigned (May 2026) — 8 sections: HeroBanner, MarketSection, ServicesSection, BusinessSection, StatsBar, SellerCTA, CitySelector, FooterSection
- [x] Dead homepage components deleted — HeroSection, ThreePillars, CategoryGrid, FreshListings, OakkartPromise
- [x] Week 2A: Market browse (/market, /market/[category]) + Listing detail (/listing/[id]) complete
- [x] Week 2B: OTP login (/login) + Post listing form (/post) complete
- [x] Week 2C: Seller Dashboard complete (layout, overview, listings, leads, profile, wishlist)
- [x] Week 2D: Search page (/search, SmartSearchBar API, /post-requirement)
- [x] Module 5: Trust & Safety system — lib/trust/, TrustBadges, ReportModal upgrade, SellerCard RLS fix, WhatsApp tracking, CommunityVerification, safety-tips page, migration 005
- [x] Module 7: One Account Multiple Profiles + Provider Accounts + Section Separation
  - Multi-profile DB flags (has_seller_profile, has_provider_profile, has_business_profile)
  - activateProfile server actions, ProfileSwitcher, ?tab= dashboard routing
  - Provider dashboard: setup, profile, packages CRUD
  - Section-aware Header (border colors, CTA, placeholder per section)
  - Section-scoped SmartSearchBar + suggestions API routing
  - /register/provider + /list-your-business entry points
  - migrations 007 (fix service_packages columns) + 008 (multi-profile flags, unique constraints)
- [x] Feature Toggle System — site_settings table, getModuleSettings(), middleware protection, admin /admin/settings page, Header/Homepage/Footer/Search all module-aware (migration 009)
- [ ] Week 3: Services + Business pages + Payments
- [ ] Week 4: Admin panel, SEO polish, AdSense, launch prep

Update this checklist as features are completed.
