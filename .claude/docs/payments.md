# Oakkart — Payments Module
**Razorpay integration for subscriptions + one-time boosts**

---

## Plans Reference

```typescript
// lib/constants/plans.ts

SELLER PLANS:
  free:    ₹0    — 2 listings, basic profile
  basic:   ₹999/year  — 15 listings, verified badge
  pro:     ₹1,999/year — unlimited, storefront, leads

SERVICE PLANS:
  basic:   ₹1,499/year — full profile, verified, leads
  pro:     ₹2,999/year — featured, analytics

BUSINESS PLANS:
  basic:   ₹2,999/year — storefront, 25 products, verified
  pro:     ₹5,999/year — unlimited, featured, international
  premium: ₹9,999/year — homepage slot, priority support

ONE-TIME BOOSTS:
  boost_7:   ₹99  — featured listing 7 days
  boost_15:  ₹199 — featured listing 15 days
  boost_30:  ₹349 — featured listing 30 days
```

---

## Razorpay Integration Pattern

```typescript
// 1. Create order (server action)
const razorpay = new Razorpay({
  key_id: process.env.RAZORPAY_KEY_ID!,
  key_secret: process.env.RAZORPAY_KEY_SECRET!,
})

const order = await razorpay.orders.create({
  amount: amount * 100, // paise
  currency: 'INR',
  receipt: `oakkart_${Date.now()}`,
})

// 2. Client-side payment
const options = {
  key: process.env.NEXT_PUBLIC_RAZORPAY_KEY_ID,
  amount: order.amount,
  currency: 'INR',
  name: 'Oakkart',
  description: planName,
  order_id: order.id,
  prefill: { contact: userPhone },
  theme: { color: '#1A6B3C' },
  handler: async (response) => {
    // Verify on server + update subscription in DB
  }
}
const rzp = new window.Razorpay(options)
rzp.open()

// 3. Verify payment (server)
const isValid = validatePaymentSignature({
  order_id, payment_id, signature,
  secret: process.env.RAZORPAY_KEY_SECRET!
})

if (isValid) {
  await supabase.from('subscriptions').insert({
    user_id, plan_name, amount,
    razorpay_order_id: order_id,
    razorpay_payment_id: payment_id,
    status: 'active',
    starts_at: new Date(),
    expires_at: addYears(new Date(), 1),
  })
  // Update seller_profiles subscription_tier
}
```

---

## Environment Variables Needed
```
RAZORPAY_KEY_ID=rzp_live_xxx
RAZORPAY_KEY_SECRET=xxx
NEXT_PUBLIC_RAZORPAY_KEY_ID=rzp_live_xxx
```

---

## Never Do
```
❌ Process payments client-side only
❌ Skip signature verification
❌ Store card details anywhere
❌ Use test keys in production
```
