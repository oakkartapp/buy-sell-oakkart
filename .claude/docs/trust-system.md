# Oakkart — Trust & Safety System (Module 5)
**Implemented in Week 3. Read this before touching any trust/fraud/report code.**

---

## New Database Tables

```
user_sessions     → Admin fraud detection only (IP, device, action)
trust_scores      → Per-user verification levels and risk flags
listing_flags     → Per-listing fraud analysis results
```

### trust_scores columns
```
user_id           → FK to users.id (unique)
phone_verified    → true by default (OTP login)
whatsapp_verified → false until admin confirms
community_verified→ false until admin verifies Facebook group membership
gst_verified      → false until admin verifies GST cert
id_verified       → false until admin verifies government ID
total_listings_posted, total_reports_received
risk_score        → 0-100
risk_flags        → text[] of flag codes
is_flagged        → admin-set flag
is_banned         → admin-set ban
velocity_violations → count of velocity limit breaches
```

### listing_flags columns
```
listing_id        → FK to listings.id (unique)
has_scam_keywords → detected in title/description
matched_scam_keywords → which keywords matched
has_suspicious_price → price < threshold % of category avg
velocity_flag     → seller exceeded velocity limit
requires_review   → any flag triggered review
review_reason     → pipe-separated flag codes
reviewed_by, reviewed_at, review_action → admin review fields
```

---

## New DB Columns Added

### users table
- `is_community_member` boolean DEFAULT false
- `community_verified_at` timestamptz
- `last_active_at` timestamptz (synced from last_active)

### reports table
- `reporter_ip` inet
- `evidence_text` text
- `admin_note` text
- `resolved_at` timestamptz
- `resolved_by` uuid → users.id

### listings table
- `posted_from_city` varchar(100)
- `whatsapp_clicks` int DEFAULT 0
- `complaint_count` int DEFAULT 0

### seller_profiles table
- `is_verified` boolean DEFAULT false (synced from users.is_verified via trigger)
- `is_community_verified` boolean DEFAULT false

---

## DB Functions

### increment_whatsapp_clicks(listing_id UUID)
- Called client-side on WhatsApp button click
- SECURITY DEFINER, granted to anon + authenticated
- Fire and forget — never await

### check_post_velocity(p_user_id UUID)
- Returns int: how many listings user posted in last 24h
- Called by fraud detection during listing creation
- SECURITY DEFINER, granted to authenticated

### sync_seller_verified() trigger
- Fires AFTER UPDATE OF is_verified ON users
- Keeps seller_profiles.is_verified in sync

### create_trust_score() trigger
- Fires AFTER INSERT ON users
- Auto-creates trust_scores row for new users

---

## lib/trust/ Folder

```
lib/trust/
  fraudDetection.ts   → analyzeListingForFraud()
  captureSession.ts   → captureUserSession()
  index.ts            → re-exports
```

### analyzeListingForFraud(listing, userId): FraudAnalysisResult
```typescript
interface FraudAnalysisResult {
  requiresReview: boolean
  flags: string[]       // e.g. ["scam_keywords:...", "velocity:5_posts_24h"]
  riskScore: number     // 0-100
  autoReject: boolean   // true only for banned sellers or velocity > 10
}
```
Called in `app/(public)/post/page.tsx` handleSubmit, BEFORE listing insert.
NEVER blocks on its own error — wrapped in try/catch.

### captureUserSession(userId, action)
Fire and forget. Called after successful listing creation.
NEVER await in user-facing code paths.

---

## RLS Fix: seller_profiles.is_verified

**Problem:** `users.is_verified` is blocked by RLS for unauthenticated reads.
**Solution:** Added `is_verified` column to `seller_profiles` (public table).
Trigger `on_user_verified_sync` keeps it in sync when `users.is_verified` changes.

**Pattern:** Always read `seller.is_verified` from `seller_profiles`, NOT from `users` join.

```typescript
// ✅ Correct — reads from seller_profiles (public)
const { data: seller } = await (supabase as any)
  .from('seller_profiles')
  .select('is_verified, is_community_verified, users ( whatsapp, avatar_url, name )')
  .eq('user_id', sellerId)
  .maybeSingle()

// ❌ Wrong — users.is_verified blocked by RLS for anon
.select('users ( is_verified, whatsapp, avatar_url, name )')
```

---

## Fraud Auto-Reject Rules

Auto-reject ONLY for:
- `seller:banned` (trust_scores.is_banned = true)
- `velocity:hard_limit_exceeded` (> 10 posts in 24h)

Everything else → listing still inserts with status 'pending' + listing_flags row created.
NEVER reject for price flags, keyword flags, or soft velocity limits alone.

---

## Report Auto-Hide Rule

Auto-hide at exactly **3 complaints** (not 1, not 5).
When `complaint_count >= 3`, listing status is set to 'pending' (removed from public view).
Implemented in `ReportModal.tsx` handleSubmit.

---

## Components

### TrustBadges (`components/trust/TrustBadges.tsx`)
Displays verification badges from a trust_scores row.
Props: `trust`, `memberSince?`, `responseRate?`, `size?: 'sm' | 'md'`
Used in SellerCard with `size="sm"`.

### CommunityVerification (`components/trust/CommunityVerification.tsx`)
Client component shown in Dashboard > Profile > Personal Info tab.
Shows "Get Community Trusted Badge" CTA if not verified.
Submits a report row with reason 'community_verification_request'.
Admin verifies and sets users.is_community_member = true in Module 9 (admin panel).

---

## Safety Tips Page

Route: `/safety-tips`
Static server component at `app/(public)/safety-tips/page.tsx`.
Already linked in Footer under Company section.

---

## Privacy Rules (Never Violate)

- NEVER expose IP addresses in any UI component
- NEVER expose device fingerprint or exact GPS in UI
- NEVER log user sessions to console in production
- Session data is admin-only (RLS enforced)

---

## Admin Panel Integration (Module 9)

- Admin sets `trust_scores.is_banned` → triggers autoReject on next listing
- Admin sets `users.is_community_member = true` → CommunityVerification badge shows
- Admin reviews `listing_flags` table for flagged listings
- Admin resolves reports via `reports.resolved_at + resolved_by + admin_note`
