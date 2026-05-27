'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import toast from 'react-hot-toast'
import { cn } from '@/lib/utils/cn'
import { PLANS, type PaidSellerPlan } from '@/lib/constants/pricing'
import { createSubscriptionOrder, verifyAndActivateSubscription } from '@/app/actions/payments'
import { useRazorpayCheckout } from './RazorpayCheckout'

interface UpgradeButtonProps {
  plan: PaidSellerPlan
  profileType: 'seller' | 'provider' | 'business'
  currentPlan: string | null
  userName: string
  userPhone: string
  subscriptionExpiresAt?: string | null
}

export default function UpgradeButton({
  plan,
  profileType,
  currentPlan,
  userName,
  userPhone,
  subscriptionExpiresAt,
}: UpgradeButtonProps) {
  const router = useRouter()
  const { openCheckout } = useRazorpayCheckout()
  const [loading, setLoading] = useState(false)

  const planConfig = PLANS.seller[plan]
  const isCurrent = currentPlan === plan

  const isExpired =
    isCurrent &&
    subscriptionExpiresAt &&
    new Date(subscriptionExpiresAt) < new Date()

  const handleUpgrade = async () => {
    setLoading(true)
    try {
      const { orderId, amount, keyId } = await createSubscriptionOrder(plan, profileType)

      openCheckout({
        orderId,
        amount,
        keyId,
        userName,
        userPhone,
        description: `Oakkart ${planConfig.name} Plan — 1 year`,
        onSuccess: async ({ paymentId, orderId: rzpOrderId, signature }) => {
          try {
            await verifyAndActivateSubscription(rzpOrderId, paymentId, signature)
            toast.success(`${planConfig.name} plan activated! Enjoy your new features.`)
            router.refresh()
          } catch {
            toast.error('Payment received but activation failed. Contact support@oakkart.com')
            setLoading(false)
          }
        },
        onFailure: (error) => {
          if (error !== 'Payment cancelled') {
            toast.error(error)
          }
          setLoading(false)
        },
      })
    } catch {
      toast.error('Failed to start payment. Please try again.')
      setLoading(false)
    }
  }

  if (isCurrent && !isExpired) {
    return (
      <button
        disabled
        className="w-full border-2 border-primary text-primary font-semibold text-xs py-2.5 rounded-xl opacity-60 cursor-not-allowed"
      >
        Current Plan
      </button>
    )
  }

  return (
    <button
      onClick={handleUpgrade}
      disabled={loading}
      className={cn(
        'w-full font-semibold text-xs py-2.5 rounded-xl transition-colors',
        isExpired
          ? 'bg-amber-500 hover:bg-amber-600 text-white disabled:opacity-50'
          : 'bg-primary hover:bg-primary/90 text-white disabled:opacity-50'
      )}
    >
      {loading ? 'Opening...' : isExpired ? `Renew — ${planConfig.priceDisplay}` : `Upgrade — ${planConfig.priceDisplay}`}
    </button>
  )
}
