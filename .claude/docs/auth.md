# Oakkart — Authentication Module
**OTP-based phone login via Supabase**

---

## Auth Strategy
- Phone OTP only (no email/password — India standard)
- Supabase Auth handles SMS via Twilio
- Session stored in cookies (SSR compatible)
- Middleware protects dashboard + admin + /post routes

---

## OTP Flow

```typescript
// Step 1: Send OTP
const { error } = await supabase.auth.signInWithOtp({
  phone: `+91${phoneNumber}`,
  options: { channel: 'sms' }
})

// Step 2: Verify OTP
const { data, error } = await supabase.auth.verifyOtp({
  phone: `+91${phoneNumber}`,
  token: otpCode,
  type: 'sms',
})

// Step 3: Get session
const { data: { session } } = await supabase.auth.getSession()
const user = session?.user
```

---

## Protected Routes

```typescript
// lib/supabase/middleware.ts
// Protect these paths — redirect to /login?redirect={path}:
const requiresAuth =
  pathname.startsWith('/dashboard') || pathname.startsWith('/post')

// Admin paths: query users.user_type, redirect to / if !== 'admin'
const adminPaths = ['/admin']
```

---

## Get Current User (Server Component)

```typescript
import { createClient } from '@/lib/supabase/server'

export default async function Page() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  
  if (!user) redirect('/login')
  
  // Get full profile
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const { data: profile } = await (supabase as any)
    .from('users')
    .select('*')
    .eq('id', user.id)
    .single()
}
```

---

## New User Registration Flow

After OTP verified → check if user exists in users table:
```typescript
// eslint-disable-next-line @typescript-eslint/no-explicit-any
const { data: existingUser } = await (supabase as any)
  .from('users')
  .select('id, name')
  .eq('id', user.id)
  .maybeSingle()

if (!existingUser?.name) {
  // New user — collect name + city (Step 3 of OTPLoginForm)
  // user_type is ALWAYS 'buyer' at registration — additional profiles activated on demand
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  await (supabase as any).from('users').upsert({
    id: user.id,
    phone: user.phone,
    name: formData.name,
    city: formData.city,
    user_type: 'buyer',   // always buyer — never collected from user
  })
  // No profile rows created at registration
  // Seller → activate via ProfileSwitcher or /register/provider
  // Business → activate via /list-your-business
}
```

**One Account Multiple Profiles** — see `.claude/docs/multi-profile.md` for full details.
Profiles activated via `lib/profiles/activateProfile.ts` server actions.
`has_seller_profile`, `has_provider_profile`, `has_business_profile` flags on users table.
Never use `user_type` for profile checks — only for admin gates.

---

## Auth Hook (Client Components)

```typescript
// hooks/useAuth.ts — extended return shape
import { useAuth } from '@/hooks/useAuth'

const {
  user, profile, isLoggedIn, isSeller, isBusiness, isAdmin, loading, signOut,
  isProvider,          // = profile?.has_provider_profile
  hasSellerProfile,    // = profile?.has_seller_profile
  hasProviderProfile,  // = profile?.has_provider_profile
  hasBusinessProfile,  // = profile?.has_business_profile
} = useAuth()

// profile: { id, name, city, user_type, phone,
//            has_seller_profile, has_provider_profile, has_business_profile } | null
// Fetched from users table after auth state change
```

---

## Header Auth Section

`components/layout/HeaderAuthSection.tsx` is a client component that:
- Shows Post Free button + Login link when logged out
- Shows Post Free button + Avatar with dropdown when logged in
- Dropdown has: Dashboard, My Listings, My Leads, Profile, Sign Out
- Sign out calls `supabase.auth.signOut()` then router.refresh()

---

## Sign Out

```typescript
const supabase = createClient() // browser client
await supabase.auth.signOut()
router.push('/')
router.refresh()
```

---

## OTP Input Component

`components/auth/OTPInputBoxes.tsx`:
- 6 input boxes, auto-advance on digit entry
- Backspace focuses previous box
- Paste support: fills all 6 boxes from clipboard
- Uses `useRef<Array<HTMLInputElement | null>>(new Array(6).fill(null))` — NOT Array.from with useRef (hooks rules violation)

---

## Login Page Route

`app/(auth)/login/page.tsx`:
- Client component (needed for OTPLoginForm)
- Auth layout centers it: `app/(auth)/layout.tsx`
- Reads `?redirect=` param and navigates there after successful login
