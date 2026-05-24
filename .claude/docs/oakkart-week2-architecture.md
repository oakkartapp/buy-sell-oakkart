# Oakkart — Week 2+ Complete Module Architecture
**Every internal page. Every component. Every interaction.**

---

## BUILD SEQUENCE (Why This Order)

```
Week 2A → Market Browse + Listing Detail
          (highest traffic pages, validates core product)

Week 2B → Search + Filters
          (needed for browse to work properly)

Week 2C → Auth (OTP Login + Register)
          (needed before any user actions)

Week 2D → Post Listing Form
          (needed for sellers — first monetization touchpoint)

Week 3A → Seller Dashboard
          (manage listings, see leads, upgrade plan)

Week 3B → Services Section Pages
          (service provider profiles, lead form)

Week 3C → Business Section Pages
          (storefronts, product catalog, RFQ)

Week 3D → Payment Integration
          (Razorpay subscriptions + featured boosts)

Week 4A → Admin Panel
          (approve listings, manage sellers, analytics)

Week 4B → SEO Pages
          (city pages, category pages, sitemap)

Week 4C → Launch Prep
          (performance, AdSense, final audit)
```

---

# MODULE 1 — MARKET BROWSE PAGE
**Route: /market and /market/[category]**

## 1.1 Page Layout

```
DESKTOP (1280px):
┌─────────────────────────────────────────────────────┐
│ HEADER (sticky)                                     │
├────────────────┬────────────────────────────────────┤
│                │ TOPBAR                             │
│  FILTER        │ Breadcrumb | Count | Sort | View   │
│  SIDEBAR       ├────────────────────────────────────┤
│  (280px fixed) │ FEATURED LISTINGS ROW              │
│                │ (horizontal scroll, paid)           │
│  Category      ├────────────────────────────────────┤
│  Price range   │ LISTING GRID                       │
│  City/Area     │ 4 columns                          │
│  Condition     │                                    │
│  Verified only │ [Card][Card][Card][Card]            │
│                │ [Card][Card][Card][Card]            │
│  [Apply]       │ -- inline lead form every 8 --     │
│                │ [Card][Card][Card][Card]            │
│                │                                    │
│                │ LOAD MORE button                   │
│                ├────────────────────────────────────┤
│                │ STICKY RIGHT PANEL                 │
│                │ "Get Matched" lead form             │
│                │ + People Also Browse               │
└────────────────┴────────────────────────────────────┘

MOBILE (375px):
- No sidebar (hidden)
- Floating "Filters" button bottom-left
- Filter opens as bottom drawer
- 2-column listing grid
- Sticky bottom: filter button + sort button
```

## 1.2 URL Structure

```
/market                        → All listings, Mumbai default
/market?city=pune              → All listings, Pune
/market/furniture              → Furniture category
/market/furniture?area=andheri → Furniture in Andheri
/market/furniture/sofas        → Subcategory
/market?q=sofa&city=mumbai     → Search results in market
```

## 1.3 Filter Sidebar Spec

```
FILTER SECTIONS (each collapsible accordion):

1. CATEGORIES
   Radio buttons for main categories
   Expands to show subcategories on selection
   "Clear" link per section

2. LOCATION
   City: Radio (Mumbai/Pune/Delhi/Bangalore)
   Area: Multi-select checkboxes
   (dependent on city selection)
   Shows 6 areas + "Show more"

3. PRICE RANGE
   Min/Max number inputs
   OR preset ranges:
   □ Under ₹1,000
   □ ₹1,000–₹10,000
   □ ₹10,000–₹50,000
   □ ₹50,000+

4. CONDITION
   Pills: All | New | Like New | Good | Fair
   Single select

5. LISTING TYPE
   □ Verified sellers only (toggle switch)
   □ Show featured only (toggle switch)

6. POSTED DATE
   Pills: Today | This Week | This Month | Any

APPLY BUTTON (mobile only — desktop auto-applies):
"Apply Filters (24 results)"
Shows live count as filters change

CLEAR ALL FILTERS link at top of sidebar
```

## 1.4 Listing Card (Final Spec)

```
DIMENSIONS: varies by grid column
ASPECT RATIO: photo 4:3, content below

┌──────────────────────────┐
│ [PHOTO 4:3]          ♡  │ ← heart = wishlist
│ FEATURED (if paid)       │ ← amber pill top-left
│                          │
├──────────────────────────┤
│ ₹15,000         Furniture│ ← price mono + category pill
│ 2 Seater Sofa Set        │ ← 2 lines max
│ 📍 Andheri West          │ ← location
│ ✓ Verified  ·  2d ago   │ ← trust + time
│ 🔥 23 interested         │ ← social proof if >10 views
└──────────────────────────┘

HOVER STATE:
- shadow-md
- translateY(-2px)
- Image subtle zoom (scale 1.03)
- WhatsApp button appears at bottom (slide up)

CLICK → goes to /listing/[slug]-[id]
```

## 1.5 Supabase Query

```typescript
// Browse page query
const { data: listings, count } = await supabase
  .from('listings')
  .select(`
    id, title, slug, price, is_negotiable, is_free,
    photos, city, area, condition, category,
    subcategory, is_featured, views_count,
    created_at, published_at,
    seller_profiles (
      display_name, is_verified, rating
    )
  `, { count: 'exact' })
  .eq('status', 'active')
  .eq('city', filters.city)
  .order('is_featured', { ascending: false })
  .order('published_at', { ascending: false })
  .range(offset, offset + 23)

// Apply optional filters:
if (filters.category) .eq('category', filters.category)
if (filters.condition) .eq('condition', filters.condition)
if (filters.minPrice) .gte('price', filters.minPrice)
if (filters.maxPrice) .lte('price', filters.maxPrice)
if (filters.area) .eq('area', filters.area)
if (filters.verifiedOnly) 
  .eq('seller_profiles.is_verified', true)
```

## 1.6 Inline Lead Form (Every 8 Listings)

```
┌──────────────────────────────────────────┐
│ 💬 Can't find what you're looking for?   │
│ Tell us — sellers will respond directly  │
│                                          │
│ [What do you need?              textarea]│
│ [+91 WhatsApp number            input  ] │
│ [      Send Request →                  ] │
└──────────────────────────────────────────┘

On submit: stores in leads table, shows success toast
No login required
```

## 1.7 Empty + Loading States

```
LOADING: 8 skeleton cards (animate-pulse)
  Gray placeholder for photo
  Gray bars for text

EMPTY STATE:
  Illustrated icon (Package)
  "No listings found"
  "Try adjusting your filters or"
  [Post a Requirement] [Browse All Categories]
```

---

# MODULE 2 — LISTING DETAIL PAGE
**Route: /listing/[slug]-[id]**

## 2.1 Full Page Layout

```
DESKTOP:
┌─────────────────────────────────────────────────────┐
│ HEADER                                              │
├─────────────────────────────────────────────────────┤
│ BREADCRUMB: Home > Mumbai > Furniture > Sofa Set    │
├───────────────────────────┬─────────────────────────┤
│ LEFT COLUMN (65%)         │ RIGHT COLUMN (35%)      │
│                           │ (sticky on scroll)      │
│ PHOTO GALLERY             │                         │
│ [Main photo]              │ SELLER CARD             │
│ [thumb][thumb][thumb]     │ ┌───────────────────┐   │
│                           │ │ Avatar  Name  ›   │   │
│ LISTING INFO              │ │ ★4.8 · Verified   │   │
│ Title (H1)                │ │ Member since 2022 │   │
│ ₹15,000  Negotiable       │ │ 12 listings       │   │
│ 📍 Andheri · 2d ago       │ │                   │   │
│                           │ │ [💬 WhatsApp]     │   │
│ SPECS TABLE               │ │ [📋 Enquiry]      │   │
│ Type | Sofa               │ │                   │   │
│ Condition | Like New      │ │ PROMISE WIDGET    │   │
│ Age | 1-2 years           │ │ ✓ Verified Seller │   │
│                           │ │ ✓ WhatsApp Direct │   │
│ DESCRIPTION               │ │ ✓ Community Trust │   │
│ Full text...              │ └───────────────────┘   │
│                           │                         │
│ MORE FROM SELLER          │ ADSENSE SLOT             │
│ [card][card][card][card]  │ 300×250                 │
│                           │                         │
│ SIMILAR LISTINGS          │ REPORT THIS AD          │
│ [card][card][card][card]  │ #OAK-1839095329         │
│                           │                         │
│ SEO TEXT BLOCK            │                         │
│ Related search links      │                         │
├───────────────────────────┴─────────────────────────┤
│ FOOTER                                              │
└─────────────────────────────────────────────────────┘

MOBILE:
Gallery → Sticky bottom bar (Price + WhatsApp) →
Seller card → Specs → Description → Similar → SEO
```

## 2.2 Photo Gallery

```
DESKTOP:
- Main image: 600px wide, 4:3 ratio
- Thumbnails: horizontal strip, 5 visible, scroll
- Click thumbnail → changes main image
- Click main → opens fullscreen lightbox

MOBILE:
- Full width swipeable carousel
- Dot indicators
- Photo count badge: "3/8"
- Pinch to zoom on touch

FEATURES:
- OLX watermark (bottom-right of each photo)
- "FEATURED" badge (amber, top-left, if paid)
- Share icon (top-right)
- Save/wishlist icon (top-right)
```

## 2.3 Specs Table (Dynamic Per Category)

```typescript
// Each category has different specs
const CATEGORY_SPECS = {
  furniture: ['type', 'material', 'condition', 'age'],
  electronics: ['brand', 'model', 'age', 'warranty', 'condition'],
  mobiles: ['brand', 'storage', 'ram', 'condition', 'with_box'],
  property_rent: ['type', 'bhk', 'bathrooms', 'furnishing', 
                  'area_sqft', 'floor', 'maintenance'],
  vehicles: ['make', 'model', 'year', 'kms_driven', 
             'fuel_type', 'transmission'],
  books: ['subject', 'author', 'edition', 'condition'],
}

// Rendered as clean 2-col table:
// Label | Value
// Condition | Like New
// Material | Solid Wood
```

## 2.4 WhatsApp CTA

```
DESKTOP: Large button in seller card
MOBILE: Sticky bottom bar always visible

WhatsApp URL format:
https://wa.me/91{phone}?text={message}

Message template:
"Hi, I saw your listing on Oakkart: 
{listing_title} (₹{price}) in {area}, {city}. 
Is it still available? 
{oakkart.com/listing/{slug}-{id}}"

Always encodeURIComponent(message)
```

## 2.5 JSON-LD Structured Data

```json
{
  "@context": "https://schema.org",
  "@type": "Product",
  "name": "listing.title",
  "description": "listing.description",
  "image": "listing.photos[0]",
  "offers": {
    "@type": "Offer",
    "price": "listing.price",
    "priceCurrency": "INR",
    "availability": "InStock",
    "seller": {
      "@type": "Person",
      "name": "seller.display_name"
    }
  }
}
```

---

# MODULE 3 — SEARCH RESULTS PAGE
**Route: /search?q=sofa&city=mumbai&category=furniture**

## 3.1 Layout

```
TOPBAR:
Results for "sofa" in Mumbai
247 results found
[Refine: sofa    ×] search bar pre-filled
Tabs: All | Market | Services | Business

LAYOUT: Same as browse (sidebar + grid)
But sidebar adds:
- "Clear search: sofa" chip at top
- Relevance sort option added

CONTENT:
- Featured results first (if any)
- Regular results sorted by relevance
- Inline lead form same as browse
```

## 3.2 Supabase Full Text Search

```typescript
const { data } = await supabase
  .from('listings')
  .select('...')
  .textSearch('title', searchQuery, {
    type: 'websearch',
    config: 'english'
  })
  .eq('status', 'active')
  .limit(24)
```

## 3.3 No Results State

```
"No results for 'sofa' in Mumbai"

Suggestions:
• Check spelling
• Try broader terms
• Browse Furniture category →
• Post a requirement — sellers will contact you
[Post a Requirement →] primary button
```

---

# MODULE 4 — OTP LOGIN + REGISTRATION
**Routes: /login, /register**

## 4.1 Login Page Layout

```
CENTERED CARD (max-w-md, mx-auto):
Background: white
Shadow: shadow-xl
Padding: p-8
Rounded: rounded-2xl

STEP 1 — Phone entry:
[Oakkart logo]
"Welcome to Oakkart"
"Login or create your account"

[+91] [          phone number          ]
      (type="tel", pattern Indian mobile)

[Send OTP →] full width primary button

"By continuing you agree to Terms & Privacy"

Below card: "31,000+ community members trust Oakkart"

STEP 2 — OTP entry:
"Enter the 6-digit code sent to +91 98XXXXXX90"
[6 OTP boxes — individual, auto-advance]
[Verify OTP →] button
"Resend OTP in 30s" (countdown timer)
"Change number" link

STEP 3 — New user only:
"Almost done! Tell us about yourself"
[Full Name input]
[City dropdown: Mumbai/Pune/Delhi/Bangalore]
[I am a: Buyer / Seller / Business] pill select
[Complete Setup →]
```

## 4.2 Auth Flow

```
POST /auth/otp/send:
supabase.auth.signInWithOtp({ phone: '+91' + phone })

POST /auth/otp/verify:
supabase.auth.verifyOtp({ phone, token, type: 'sms' })

After verify:
1. Check if user exists in users table
2. If yes → redirect to intended page
3. If no → show Step 3 (name + city + type)
4. After Step 3 → insert into users table → redirect

Redirect logic:
- If came from /post → back to /post
- If came from /dashboard → to /dashboard
- Otherwise → to homepage
```

## 4.3 Protected Route Behaviour

```
Clicking "Post Free Listing" when logged out:
→ Saves intended destination
→ Redirects to /login
→ After login → back to /post

Clicking "Save listing" when logged out:
→ Toast: "Login to save listings"
→ Opens login modal (don't redirect)

Dashboard access when logged out:
→ middleware.ts catches it
→ Redirects to /login?redirect=/dashboard
```

---

# MODULE 5 — POST LISTING FORM
**Route: /post**

## 5.1 Multi-Step Flow

```
PROGRESS BAR: Step 1 → 2 → 3 → 4

STEP 1: Choose Category
STEP 2: Listing Details (dynamic per category)
STEP 3: Add Photos
STEP 4: Location + Review + Submit
```

## 5.2 Step 1 — Category Selection

```
DESKTOP: 2-panel layout
Left: Main categories (icon + name + chevron)
Right: Subcategories appear on hover/click

MOBILE: Single drill-down
Tap category → slides to subcategories
Back button returns to categories

CATEGORIES:
🛋 Furniture       → Sofas/Beds/Tables/Wardrobes
📱 Mobiles         → Smartphones/Tablets/Accessories
💻 Electronics     → Laptops/TVs/Audio/Appliances
🚗 Vehicles        → Cars/Bikes/Cycles/Parts
🏠 Property        → For Rent/For Sale/PG/Plots
📚 Books & Study   → School/JEE-NEET/College/Notes
👗 Fashion         → Men/Women/Kids/Footwear
🏋 Sports & Hobbies→ Fitness/Sports/Musical/Games
🐾 Pets            → Dogs/Cats/Birds/Accessories
🔧 Services        → (routes to service listing)
📦 Other           → Everything else
```

## 5.3 Step 2 — Dynamic Form Fields

```
ALL CATEGORIES share these base fields:
- Ad Title* (5-75 chars, live counter)
- Description* (10-4096 chars)
- Condition* (New/Like New/Good/Fair — pills)
- Price* (₹ input, "Free" toggle, "Negotiable" checkbox)

FURNITURE adds:
- Item Type (pills: Sofa/Bed/Table/Chair/Wardrobe/Other)
- Material (pills: Wood/Metal/Fabric/Plastic/Other)
- Age (pills: <1yr/1-3yr/3-5yr/>5yr)

MOBILES adds:
- Brand (searchable select: Samsung/Apple/OnePlus etc.)
- Storage (pills: 16/32/64/128/256GB+)
- With box (toggle)
- With accessories (toggle)

ELECTRONICS adds:
- Brand (searchable select)
- Age (pills)
- Working condition (toggle: Yes/No)
- Warranty remaining (toggle)

PROPERTY (For Rent) adds:
- Property type (pills: Flat/Independent/PG/Villa)
- BHK (pills: 0/1/2/3/4+)
- Bathrooms (pills)
- Furnishing (pills: Furnished/Semi/Unfurnished)
- Area sqft (number input)
- Floor + Total floors
- Maintenance/month
- Bachelors allowed (toggle)
- Car parking (pills: 0/1/2/3+)
- Listed by (pills: Owner/Dealer/Builder)

VEHICLES adds:
- Make (select: Maruti/Honda/Hero/TVS etc.)
- Model (dependent select)
- Year (1990-2025 select)
- KMs driven (number)
- Fuel (pills: Petrol/Diesel/Electric/CNG)
- Transmission (pills: Manual/Automatic)

BOOKS adds:
- Type (pills: Textbook/Notes/Guide/Other)
- Subject (pills: JEE/NEET/CBSE/College/Other)
- Author (text input)
- Edition (text input)
```

## 5.4 Step 3 — Photo Upload

```
PHOTO GRID (OLX style):
20 slots displayed as grid
Slot 1: "📷 Add Photo" button (blue dashed border)
Remaining: empty gray squares (dashed border)

On click/tap:
- Opens file picker
- Accepts: jpg, jpeg, png, heic, webp
- Max 5MB per file
- Client-side compression via browser-image-compression
  (maxSizeMB: 0.5, maxWidthOrHeight: 1200)
- Shows thumbnail immediately (FileReader API)

FEATURES:
- "Cover photo" label on first image
- Drag to reorder (desktop only)
- X button to remove
- Progress indicator during upload

FREE: 10 photos max
PAID: 20 photos max
(Show upgrade prompt if user hits 10 limit)

TIP BOX:
"📸 Good photos get 5× more responses"
"• Use natural light"
"• Show all angles"
"• Include close-ups of any damage"
```

## 5.5 Step 4 — Location + Review

```
LOCATION:
Tabs: [📋 Select Manually] [📍 Use My Location]

Manual tab:
City* (pills: Mumbai/Pune/Delhi/Bangalore)
Area* (dependent dropdown based on city)
Pincode (optional — auto-fills area if entered)

GPS tab:
[📍 Detect My Location] button
Browser navigator.geolocation
Shows detected area + city for confirmation
"Use this location" button

REVIEW SECTION:
Shows listing summary card
Pre-filled: Name + Phone from profile
"Edit profile" link if wrong

[🚀 Post Listing] button (full width, primary green)

"Your listing will be reviewed and published
within 2 hours"

POST-SUBMIT SUCCESS SCREEN:
✅ "Listing Submitted!"
"We'll review and publish within 2 hours"
[View My Listings] [Post Another]
```

---

# MODULE 6 — SELLER DASHBOARD
**Routes: /dashboard/***

## 6.1 Dashboard Layout

```
DESKTOP:
┌──────────┬──────────────────────────────────────────┐
│          │ TOPBAR: "My Dashboard"  [+ Post Listing] │
│ SIDEBAR  ├──────────────────────────────────────────┤
│ 160px    │                                          │
│          │ MAIN CONTENT AREA                        │
│ Dashboard│                                          │
│ Listings │                                          │
│ Profile  │                                          │
│ Leads    │                                          │
│ Analytics│                                          │
│ Upgrade  │                                          │
│          │                                          │
└──────────┴──────────────────────────────────────────┘

MOBILE:
Bottom tab bar: Home | Listings | Post | Leads | Profile
```

## 6.2 Dashboard Overview Page

```
PROFILE COMPLETION WIDGET:
Circular progress (0-100%)
"X steps to Verified Seller"
Each incomplete step shown as action card:
- "Add profile photo" → /dashboard/profile
- "Add WhatsApp number" → /dashboard/profile
- "Post your first listing" → /post
- "Get your first review" → shows tips

QUICK STATS ROW (4 cards):
[Active Listings: 3]
[Total Views: 247]
[Leads Received: 12]
[Profile Score: 65%]

RECENT LISTINGS (last 3):
Listing card + status badge
[Active/Pending/Sold/Expired]
Quick actions: Edit | Mark Sold | Boost | Delete

RECENT LEADS (last 3):
Lead summary + time
"Someone asked about: Sofa Set"
[View Lead →] button

UPGRADE PROMPT (if free tier):
"Upgrade to Pro — get unlimited listings + lead alerts"
[See Plans →]
```

## 6.3 My Listings Page

```
FILTER TABS:
All (12) | Active (8) | Pending (2) | Sold (1) | Expired (1)

WARNING NUDGE (if any):
"2 listings expiring in 3 days — renew to stay visible"
[Renew All] button

LISTING MANAGEMENT TABLE:
Each row:
[Thumbnail] [Title] [Price] [Views] [Leads] [Status] [Actions]

Actions dropdown:
- Edit listing
- Mark as sold
- Boost listing (₹99)
- Renew (if expired)
- Delete
- Share link

BULK ACTIONS (select multiple):
Renew selected | Delete selected

EMPTY STATE:
"You haven't posted any listings yet"
[Post Your First Listing →]
```

## 6.4 Edit Profile Page

```
TABS:
Primary Details | Contact | Subscription

PRIMARY DETAILS:
- Profile photo (upload)
- Display name
- Bio (optional)
- Member type: Individual Seller / Business

CONTACT:
- WhatsApp number* (primary)
- Alternate mobile
- Email
- City + Area

SUBSCRIPTION TAB:
Current plan: Free / Basic / Pro
Expiry date (if paid)
[Upgrade Plan] or [Renew] button
Plan comparison table
```

## 6.5 Leads Page

```
TABS: All Leads | Unread | Archived

Each lead card:
┌────────────────────────────────────────────┐
│ 👤 Buyer Name (or Anonymous)               │
│ "I need a 3-seater sofa, budget ₹8,000"   │
│ 📍 Andheri West · ⏰ 2 hours ago           │
│ Re: Wooden Sofa Set (your listing)         │
│ [💬 Reply on WhatsApp] [Archive]           │
└────────────────────────────────────────────┘

FREE PLAN: Shows last 5 leads, blurs older
PAID PLAN: All leads, instant WhatsApp alerts
```

---

# MODULE 7 — SERVICES SECTION PAGES
**Routes: /services, /services/[category], /provider/[slug]**

## 7.1 Services Browse Page

```
LAYOUT: Similar to Market but different feel
Background: #F0F7FF (light blue tint)

HERO:
"Find trusted professionals in Mumbai"
Category icon grid (same as homepage section)

FEATURED PROVIDERS:
Horizontal scroll of 6 provider cards
UrbanCompany-style

CATEGORY SECTIONS:
Repairs & Home | Beauty & Wellness |
Move & Relocate | Education

Each section: horizontal scroll of service cards
```

## 7.2 Service Category Page (/services/ac-repair)

```
LAYOUT:
Left: Filters (area, rating, price range)
Main: Provider cards grid

PROVIDER CARD:
[Photo] Name | ★Rating | Reviews
Services offered | Areas covered
"Starts ₹449" | [Contact on WhatsApp]

FEATURED AT TOP: Paid placement
```

## 7.3 Service Provider Profile (/provider/[slug])

```
TABS: Overview | Services | Reviews | Photos

OVERVIEW:
Cover photo + logo
Name + verified badge
Rating + review count
Response time
Areas served
About text
WhatsApp + Call buttons

SERVICES TAB:
Package cards (UrbanCompany style):
[AC Service — 1 AC — ₹449 — Book Now]
[AC Service — 2 ACs — ₹799 — Book Now]

REVIEWS TAB:
Rating breakdown
Individual review cards (buyer + rating + comment)
```

---

# MODULE 8 — BUSINESS SECTION PAGES
**Routes: /business, /business/[category], /business/[city]/[slug]**

## 8.1 Business Browse Page

```
LAYOUT: Professional, IndiaMart-feel
Background: white

HERO:
Search: "Enter product / service to search"
[Mumbai ▾] [Search] [Post RFQ]

CATEGORY SECTIONS:
Manufacturing | Wholesale | Textile | Machinery etc.

FEATURED SUPPLIERS:
Horizontal scroll

STICKY RIGHT PANEL:
"Tell us what you need"
Name + Phone + Requirement
[Get Quotes →]
```

## 8.2 Business Storefront (/business/mumbai/royal-furniture)

```
TABS: Overview | Products | Reviews | About

OVERVIEW:
Cover banner + logo
Business name + verified badges
(GST Verified | Verified Business | Export Ready)
Rating + years in business
WhatsApp + Enquiry buttons
Address + map link
Business hours

PRODUCTS TAB:
Product catalog grid
Each product: photo + name + price/get quote + specs
Pagination

"Get Bulk Quote" form (IndiaMart RFQ style):
Product name, Quantity, Unit, Budget, Timeline
[Submit Requirement]

ABOUT TAB:
Full company description
Certifications + awards
Social links
```

---

# MODULE 9 — PAYMENT + SUBSCRIPTION
**Routes: /pricing, /dashboard/subscription**

## 9.1 Pricing Page

```
TOGGLE: Monthly | Yearly (save 20%)

THREE PLAN CARDS:
Free | Basic ₹999/yr | Pro ₹1,999/yr

Each card:
- Price prominently
- Features list with ✓/✗
- "Get Started" or "Upgrade" CTA
- Most Popular badge on Pro

FEATURE COMPARISON TABLE (below cards):
Row per feature, col per plan

SEPARATE SECTIONS:
Service Provider Plans
Business Plans
One-time Boosts
```

## 9.2 Razorpay Integration Flow

```
1. User clicks "Upgrade to Pro"
2. Server creates Razorpay order
3. Razorpay modal opens (prefilled phone)
4. Payment success → webhook → update subscription
5. Show success screen + new features unlocked

Featured Listing Boost:
₹99 for 7 days | ₹199 for 15 days | ₹349 for 30 days
Select duration → pay → listing gets featured badge
```

---

# MODULE 10 — ADMIN PANEL
**Routes: /admin/***

## 10.1 Admin Overview

```
STATS CARDS:
Today's listings (pending approval)
Total active listings
Total users
Revenue this month

QUICK ACTIONS:
[Review Pending Listings]
[Review Reports]
[Manage Featured Slots]
```

## 10.2 Listing Approval Queue

```
Each pending listing:
[Thumbnail] Title | Seller | Category | City | Time
[Approve ✓] [Reject ✗] [Edit] [Preview]

Reject shows reason dropdown:
- Spam/Duplicate
- Inappropriate content
- Wrong category
- Incomplete information
- Other (text field)

Auto-notify seller via email on approve/reject
```

## 10.3 Seller Management

```
Table: Name | Phone | Type | Plan | Listings | Joined
Filters: City | Plan type | Verified status
Actions: View profile | Verify | Suspend | Message
```

## 10.4 Reports Queue

```
Reported listings with reason
[Keep listing] [Remove listing] [Warn seller]
```

---

# MODULE 11 — SEO PAGES
**Routes: /[city], /[city]/[area]**

## 11.1 City Landing Page (/mumbai)

```
H1: "Buy, Sell & Hire in Mumbai — Oakkart"

SECTIONS:
Popular categories in Mumbai (with counts)
Fresh listings in Mumbai (8 cards)
Popular services in Mumbai
Popular areas in Mumbai (chip grid)
About Mumbai marketplace (SEO text block, 300 words)

METADATA:
title: "Buy Sell & Local Services in Mumbai | Oakkart"
description: "Oakkart Mumbai — trusted marketplace for 
buying, selling furniture, electronics, and hiring 
local services. Verified sellers, direct WhatsApp."
```

## 11.2 Category SEO Pages

```
/market/furniture/mumbai
Title: "Furniture for Sale in Mumbai | Buy Used Furniture"
H1: "Buy & Sell Furniture in Mumbai"
Content: Listings grid + SEO text block + related searches
```

---

# MODULE 12 — NOTIFICATION SYSTEM

## 12.1 Toast Notifications (All Pages)

```
Library: react-hot-toast (already installed)
Position: bottom-center on mobile, top-right on desktop

Types:
✅ Success: "Listing posted! Under review."
❌ Error: "Failed to post. Try again."
ℹ️ Info: "Login to save listings"
⚠️ Warning: "Listing expires in 3 days"
```

## 12.2 WhatsApp Notifications (Phase 2)

```
Events that trigger WhatsApp notification to seller:
- New lead received
- Listing approved by admin
- Listing expiring in 3 days
- New review posted
- Subscription expiring in 7 days

Via: WhatsApp Business API (Twilio)
Template messages (pre-approved by Meta)
```

---

# BUILD PROMPTS — WEEK 2A

## Week 2A Prompt — Browse + Listing Detail

Give this to Claude Code (with architecture doc attached):

```
OAKKART WEEK 2A — MARKET BROWSE + LISTING DETAIL
Read .claude/index.md, .claude/docs/database.md,
.claude/docs/seo.md, .claude/docs/design-system.md

BUILD IN THIS ORDER:

TASK 1: /market browse page with:
- FilterSidebar component (desktop: fixed left, mobile: drawer)
- ListingGrid component (2→4 column responsive)
- Real Supabase query (see database.md)
- Loading skeleton (8 cards)
- Empty state with CTA
- Inline lead form every 8 listings
- Load More button (pagination)
- URL params for filters (city, category, condition, price)
- Dynamic metadata

TASK 2: /listing/[id] detail page with:
- Photo gallery (main + thumbnails, fullscreen click)
- Dynamic specs table per category
- Seller card (sticky on desktop)
- WhatsApp CTA button + URL format
- JSON-LD structured data
- "More from this seller" row (4 cards)
- "Similar listings" row (4 cards)
- SEO text block
- Report this ad button
- Mobile: sticky bottom bar (price + WhatsApp)
- Breadcrumb navigation

TASK 3: Update ListingCard component:
- Add hover WhatsApp button
- Add social proof "X interested"
- Proper image loading with blur placeholder
- Proper price format (Indian numbering)

Use .claude/docs/database.md query patterns.
Use .claude/docs/design-system.md for all styling.
Use .claude/docs/seo.md for metadata.

After each task confirm what was built.
```

---

# .claude/docs UPDATE NEEDED

After Week 2A is built, update these files:

```
.claude/docs/pages-listings.md → Create this file
  Document all listing-related pages

.claude/docs/pages-dashboard.md → Create this file
  Document dashboard pages

.claude/index.md → Update build checklist
  Mark Week 2A items as complete

.claude/docs/database.md → Add any new queries found
```

---

*Oakkart Module Architecture v1.0*
*Covers: 12 modules, all internal pages*
*Ready for Week 2 development*
