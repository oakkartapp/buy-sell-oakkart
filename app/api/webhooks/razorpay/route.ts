import { createClient } from '@supabase/supabase-js'
import { verifyWebhookSignature } from '@/lib/payments/razorpay'
import { BOOST_PRICES, PLANS, type BoostType, type PaidSellerPlan } from '@/lib/constants/pricing'

// Use service role to bypass RLS — this route has no user session
function getAdminClient() {
  return createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.SUPABASE_SERVICE_ROLE_KEY!
  )
}

const PROFILE_TABLE_MAP = {
  seller: 'seller_profiles',
  provider: 'service_providers',
  business: 'business_profiles',
} as const

type ProfileType = keyof typeof PROFILE_TABLE_MAP

export async function POST(request: Request) {
  const body = await request.text()
  const signature = request.headers.get('x-razorpay-signature') ?? ''

  const isValid = verifyWebhookSignature(body, signature)
  if (!isValid) {
    return Response.json({ error: 'Invalid signature' }, { status: 400 })
  }

  let event: { event: string; payload: { payment: { entity: { order_id: string; id: string } } } }
  try {
    event = JSON.parse(body)
  } catch {
    return Response.json({ error: 'Invalid JSON' }, { status: 400 })
  }

  if (event.event !== 'payment.captured') {
    return Response.json({ received: true })
  }

  const payment = event.payload.payment.entity
  const razorpayOrderId = payment.order_id
  const razorpayPaymentId = payment.id

  const supabase = getAdminClient()

  const { data: order } = await (supabase as any)
    .from('orders')
    .select('*')
    .eq('razorpay_order_id', razorpayOrderId)
    .single()

  if (!order || order.status === 'paid') {
    return Response.json({ received: true })
  }

  if (order.order_type === 'featured_listing') {
    const boostType = order.metadata.boost_type as BoostType
    const boost = BOOST_PRICES[boostType]

    // Extend from current featured_until if still active, so stacked boosts don't overwrite each other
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

    await Promise.all([
      (supabase as any)
        .from('listings')
        .update({ is_featured: true, featured_until: featuredUntil.toISOString() })
        .eq('id', order.reference_id),

      (supabase as any)
        .from('orders')
        .update({ status: 'paid', razorpay_payment_id: razorpayPaymentId, paid_at: new Date().toISOString() })
        .eq('razorpay_order_id', razorpayOrderId),
    ])
  }

  if (order.order_type === 'subscription') {
    const plan = order.metadata.plan as PaidSellerPlan
    const profileType = order.metadata.profileType as ProfileType
    const expiresAt = new Date()
    expiresAt.setFullYear(expiresAt.getFullYear() + 1)

    const table = PROFILE_TABLE_MAP[profileType]

    await Promise.all([
      (supabase as any)
        .from(table)
        .update({ subscription_tier: plan, subscription_expires_at: expiresAt.toISOString() })
        .eq('user_id', order.user_id),

      (supabase as any).from('subscriptions').insert({
        user_id: order.user_id,
        profile_type: profileType,
        plan,
        razorpay_payment_id: razorpayPaymentId,
        amount_paid: PLANS.seller[plan].price,
        expires_at: expiresAt.toISOString(),
      }),

      (supabase as any)
        .from('orders')
        .update({ status: 'paid', razorpay_payment_id: razorpayPaymentId, paid_at: new Date().toISOString() })
        .eq('razorpay_order_id', razorpayOrderId),
    ])
  }

  return Response.json({ received: true })
}
