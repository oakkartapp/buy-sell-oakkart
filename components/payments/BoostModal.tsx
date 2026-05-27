'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import toast from 'react-hot-toast'
import { Zap } from 'lucide-react'
import Modal from '@/components/ui/Modal'
import { cn } from '@/lib/utils/cn'
import { BOOST_PRICES, type BoostType } from '@/lib/constants/pricing'
import { createBoostOrder, verifyAndActivateBoost } from '@/app/actions/payments'
import { useRazorpayCheckout } from './RazorpayCheckout'

interface BoostModalProps {
  open: boolean
  onClose: () => void
  listingId: string
  listingTitle: string
  userName: string
  userPhone: string
}

export default function BoostModal({
  open,
  onClose,
  listingId,
  listingTitle,
  userName,
  userPhone,
}: BoostModalProps) {
  const router = useRouter()
  const { openCheckout } = useRazorpayCheckout()
  const [selected, setSelected] = useState<BoostType | null>(null)
  const [loading, setLoading] = useState(false)

  const handleBoost = async () => {
    if (!selected) return
    setLoading(true)
    try {
      const { orderId, amount, keyId } = await createBoostOrder(listingId, selected)

      openCheckout({
        orderId,
        amount,
        keyId,
        userName,
        userPhone,
        description: `Featured listing boost — ${BOOST_PRICES[selected].label}`,
        onSuccess: async ({ paymentId, orderId: rzpOrderId, signature }) => {
          try {
            await verifyAndActivateBoost(rzpOrderId, paymentId, signature)
            toast.success('Listing boosted! It will now appear at the top of search results.')
            onClose()
            router.refresh()
          } catch {
            toast.error('Payment received but activation failed. Contact support.')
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

  return (
    <Modal open={open} onClose={onClose} title="Boost Listing" size="sm">
      <div className="flex items-start gap-3 mb-5 p-3 bg-amber-50 rounded-xl border border-amber-100">
        <Zap className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
        <div>
          <p className="text-sm font-medium text-amber-900">{listingTitle}</p>
          <p className="text-xs text-amber-700 mt-0.5">
            Featured listings get 5× more views and appear at the top of search results.
          </p>
        </div>
      </div>

      <div className="space-y-2.5 mb-5">
        {(Object.entries(BOOST_PRICES) as [BoostType, (typeof BOOST_PRICES)[BoostType]][]).map(
          ([key, boost]) => (
            <button
              key={key}
              onClick={() => setSelected(key)}
              className={cn(
                'w-full flex items-center justify-between p-4 rounded-xl border-2 transition-all text-left',
                selected === key
                  ? 'border-primary bg-primary/5'
                  : 'border-gray-200 hover:border-gray-300'
              )}
            >
              <div>
                <p className="font-semibold text-sm text-gray-900">Featured for {boost.label}</p>
                <p className="text-xs text-gray-500 mt-0.5">{boost.days} days boost</p>
              </div>
              <div className="text-right shrink-0 ml-4">
                {'badge' in boost && boost.badge && (
                  <span className="text-xs bg-amber-100 text-amber-700 px-2 py-0.5 rounded-full font-medium block mb-1">
                    {boost.badge}
                  </span>
                )}
                <p className="font-mono font-bold text-gray-900">{boost.priceDisplay}</p>
              </div>
            </button>
          )
        )}
      </div>

      <button
        onClick={handleBoost}
        disabled={!selected || loading}
        className="w-full bg-primary hover:bg-primary/90 disabled:opacity-50 text-white font-bold py-3 rounded-xl transition-colors min-h-[44px]"
      >
        {loading
          ? 'Opening payment...'
          : selected
            ? `Pay ${BOOST_PRICES[selected].priceDisplay} →`
            : 'Select a duration'}
      </button>

      <p className="text-xs text-gray-400 text-center mt-3">
        Powered by Razorpay · Secure payment
      </p>
    </Modal>
  )
}
