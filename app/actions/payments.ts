'use server'

import { revalidatePath } from 'next/cache'
import { createClient } from '@/lib/supabase/server'
import { createRazorpayOrder, verifyPaymentSignature } from '@/lib/payments/razorpay'
import { BOOST_PRICES, PLANS, type BoostType, type PaidSellerPlan } from '@/lib/constants/pricing'

// ─── Action 1: Create featured listing (boost) order ──────────────────────────

interface BoostOrderResult {
  orderId: string
  amount: number
  keyId: string
}

export async function createBoostOrder(
  listingId: string,
  boostType: BoostType
): Promise<BoostOrderResult> {
  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()
  if (!user) throw new Error('Unauthorized')

  // Verify listing belongs to this user
  const { data: listing } = await (supabase as any)
    .from('listings')
    .select('id, seller_id, title')
    .eq('id', listingId)
    .eq('seller_id', user.id)
    .single()
  if (!listing) throw new Error('Forbidden')

  const boost = BOOST_PRICES[boostType]

  const order = await createRazorpayOrder(boost.price, `boost_${listingId}_${Date.now()}`, {
    user_id: user.id,
    listing_id: listingId,
    boost_type: boostType,
  })

  const { error: insertError } = await (supabase as any).from('orders').insert({
    user_id: user.id,
    order_type: 'featured_listing',
    reference_id: listingId,
    razorpay_order_id: order.id,
    amount: boost.price,
    status: 'created',
    metadata: {
      boost_type: boostType,
      days: boost.days,
      listing_title: listing.title,
    },
  })
  if (insertError) throw new Error('Failed to record order')

  return {
    orderId: order.id,
    amount: boost.price,
    keyId: process.env.NEXT_PUBLIC_RAZORPAY_KEY_ID!,
  }
}

// ─── Action 2: Verify signature and activate listing boost ────────────────────

export async function verifyAndActivateBoost(
  orderId: string,
  paymentId: string,
  signature: string
): Promise<{ success: boolean }> {
  // Verify signature FIRST — never skip
  const isValid = verifyPaymentSignature(orderId, paymentId, signature)
  if (!isValid) throw new Error('Invalid payment signature')

  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()
  if (!user) throw new Error('Unauthorized')

  const { data: order } = await (supabase as any)
    .from('orders')
    .select('*')
    .eq('razorpay_order_id', orderId)
    .eq('user_id', user.id)
    .single()
  if (!order) throw new Error('Order not found')

  // Idempotency — webhook may have already processed this
  if (order.status === 'paid') return { success: true }

  const boostType = order.metadata.boost_type as BoostType
  const boost = BOOST_PRICES[boostType]

  // Extend from current featured_until if still active, so a second boost stacks correctly
  const { data: currentListing } = await (supabase as any)
    .from('listings')
    .select('featured_until')
    .eq('id', order.reference_id)
    .single()

  const baseDate =
    currentListing?.featured_until && new Date(currentListing.featured_until) > new Date()
      ? new Date(currentListing.featured_until)
      : new Date()

  const featuredUntil = new Date(baseDate)
  featuredUntil.setDate(featuredUntil.getDate() + boost.days)

  const [listingResult, orderResult] = await Promise.all([
    (supabase as any)
      .from('listings')
      .update({
        is_featured: true,
        featured_until: featuredUntil.toISOString(),
      })
      .eq('id', order.reference_id),

    (supabase as any)
      .from('orders')
      .update({
        status: 'paid',
        razorpay_payment_id: paymentId,
        paid_at: new Date().toISOString(),
      })
      .eq('razorpay_order_id', orderId),
  ])

  if (listingResult.error) throw new Error('Failed to activate boost')
  if (orderResult.error) throw new Error('Failed to update order')

  revalidatePath('/dashboard/listings')
  revalidatePath('/market')
  return { success: true }
}

// ─── Action 3: Create subscription order ──────────────────────────────────────

interface SubscriptionOrderResult {
  orderId: string
  amount: number
  keyId: string
}

export async function createSubscriptionOrder(
  plan: PaidSellerPlan,
  profileType: 'seller' | 'provider' | 'business'
): Promise<SubscriptionOrderResult> {
  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()
  if (!user) throw new Error('Unauthorized')

  const planConfig = PLANS.seller[plan]

  const order = await createRazorpayOrder(planConfig.price, `sub_${user.id}_${Date.now()}`, {
    user_id: user.id,
    plan,
    profile_type: profileType,
  })

  const { error: insertError } = await (supabase as any).from('orders').insert({
    user_id: user.id,
    order_type: 'subscription',
    razorpay_order_id: order.id,
    amount: planConfig.price,
    status: 'created',
    metadata: { plan, profileType },
  })
  if (insertError) throw new Error('Failed to record order')

  return {
    orderId: order.id,
    amount: planConfig.price,
    keyId: process.env.NEXT_PUBLIC_RAZORPAY_KEY_ID!,
  }
}

// ─── Action 4: Verify signature and activate subscription ─────────────────────

const PROFILE_TABLE_MAP = {
  seller: 'seller_profiles',
  provider: 'service_providers',
  business: 'business_profiles',
} as const

export async function verifyAndActivateSubscription(
  orderId: string,
  paymentId: string,
  signature: string
): Promise<{ success: boolean }> {
  // Verify signature FIRST — never skip
  const isValid = verifyPaymentSignature(orderId, paymentId, signature)
  if (!isValid) throw new Error('Invalid payment signature')

  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()
  if (!user) throw new Error('Unauthorized')

  const { data: order } = await (supabase as any)
    .from('orders')
    .select('*')
    .eq('razorpay_order_id', orderId)
    .eq('user_id', user.id)
    .single()
  if (!order) throw new Error('Order not found')

  // Idempotency — webhook may have already processed this
  if (order.status === 'paid') return { success: true }

  const plan = order.metadata.plan as PaidSellerPlan
  const profileType = order.metadata.profileType as 'seller' | 'provider' | 'business'

  const expiresAt = new Date()
  expiresAt.setFullYear(expiresAt.getFullYear() + 1) // 1 year from payment date

  const table = PROFILE_TABLE_MAP[profileType]

  const [profileResult, , orderResult] = await Promise.all([
    // Update subscription tier on the profile
    (supabase as any)
      .from(table)
      .update({
        subscription_tier: plan,
        subscription_expires_at: expiresAt.toISOString(),
      })
      .eq('user_id', user.id),

    // Create subscription record
    (supabase as any).from('subscriptions').insert({
      user_id: user.id,
      profile_type: profileType,
      plan,
      razorpay_payment_id: paymentId,
      amount_paid: PLANS.seller[plan].price,
      expires_at: expiresAt.toISOString(),
    }),

    // Mark order paid
    (supabase as any)
      .from('orders')
      .update({
        status: 'paid',
        razorpay_payment_id: paymentId,
        paid_at: new Date().toISOString(),
      })
      .eq('razorpay_order_id', orderId),
  ])

  if (profileResult.error) throw new Error('Failed to activate subscription')
  if (orderResult.error) throw new Error('Failed to update order')

  revalidatePath('/dashboard')
  revalidatePath('/dashboard/profile')
  return { success: true }
}
