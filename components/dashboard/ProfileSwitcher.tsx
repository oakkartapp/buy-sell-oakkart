'use client'

import { useState, useTransition } from 'react'
import { useRouter } from 'next/navigation'
import { ShoppingBag, Tag, Wrench, Building2, Plus, Loader2 } from 'lucide-react'
import toast from 'react-hot-toast'
import { cn } from '@/lib/utils/cn'
import {
  activateSellerProfile,
  activateProviderProfile,
  activateBusinessProfile,
} from '@/lib/profiles/activateProfile'

interface ProfileSwitcherProps {
  userId: string
  userName: string
  userCity: string
  hasSeller: boolean
  hasProvider: boolean
  hasBusiness: boolean
  activeProfile: string
}

interface ActivateModalProps {
  label: string
  description: string
  onConfirm: () => Promise<void>
  onClose: () => void
}

function ActivateModal({ label, description, onConfirm, onClose }: ActivateModalProps) {
  const [pending, startTransition] = useTransition()

  const handleConfirm = () => {
    startTransition(async () => {
      await onConfirm()
    })
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-black/40" onClick={onClose} />
      <div className="relative bg-white rounded-2xl shadow-xl w-full max-w-sm p-6">
        <h3 className="font-display font-bold text-lg text-gray-900 mb-1">{label}</h3>
        <p className="text-sm text-gray-500 mb-5">{description}</p>
        <div className="flex gap-3">
          <button
            onClick={onClose}
            className="flex-1 border border-gray-300 text-gray-700 font-semibold py-2.5 rounded-xl hover:bg-gray-50 transition-colors"
          >
            Cancel
          </button>
          <button
            onClick={handleConfirm}
            disabled={pending}
            className="flex-1 bg-primary text-white font-semibold py-2.5 rounded-xl hover:bg-primary/90 disabled:opacity-60 transition-colors flex items-center justify-center gap-2"
          >
            {pending ? <Loader2 className="w-4 h-4 animate-spin" /> : null}
            Activate Free
          </button>
        </div>
      </div>
    </div>
  )
}

type ModalType = 'seller' | 'provider' | 'business' | null

export default function ProfileSwitcher({
  userId,
  userName,
  userCity,
  hasSeller,
  hasProvider,
  hasBusiness,
  activeProfile,
}: ProfileSwitcherProps) {
  const router = useRouter()
  const [openModal, setOpenModal] = useState<ModalType>(null)

  const switchTab = (tab: string) => {
    const params = new URLSearchParams(window.location.search)
    params.set('tab', tab)
    router.push(`/dashboard?${params.toString()}`)
  }

  const handleActivate = async (type: ModalType) => {
    if (!type) return
    let result: { success: boolean; error?: string }

    if (type === 'seller') {
      result = await activateSellerProfile(userId, userName, userCity)
    } else if (type === 'provider') {
      result = await activateProviderProfile(userId, userName, userCity)
    } else {
      result = await activateBusinessProfile(userId, userName, userCity)
    }

    if (!result.success) {
      toast.error(result.error ?? 'Activation failed. Please try again.')
      return
    }

    setOpenModal(null)
    toast.success('Profile activated!')

    if (type === 'provider') {
      router.push('/dashboard/provider/setup')
    } else if (type === 'business') {
      router.push('/dashboard/business/setup')
    } else {
      router.push('/dashboard?tab=seller')
    }
  }

  const MODAL_CONFIG: Record<NonNullable<ModalType>, { label: string; description: string }> = {
    seller: {
      label: 'Start Selling on Oakkart',
      description: 'List second-hand items, get leads from buyers, and manage your listings — all free.',
    },
    provider: {
      label: 'List Your Service',
      description: "Create a service profile, add packages, and get booked by customers in your area.",
    },
    business: {
      label: 'List Your Business',
      description: 'Create a B2B storefront, add products, and connect with buyers across India.',
    },
  }

  return (
    <>
      <div className="flex gap-2 mb-6 overflow-x-auto scrollbar-hide pb-1 -mx-4 px-4 sm:mx-0 sm:px-0">
        {/* Buyer — always present */}
        <button
          onClick={() => switchTab('buyer')}
          className={cn(
            'flex items-center gap-1.5 px-3.5 py-2 rounded-full text-sm font-semibold whitespace-nowrap transition-colors border',
            activeProfile === 'buyer'
              ? 'bg-gray-800 text-white border-gray-800'
              : 'bg-white text-gray-600 border-gray-200 hover:border-gray-400'
          )}
        >
          <ShoppingBag className="w-3.5 h-3.5" />
          Buyer
        </button>

        {/* Seller */}
        {hasSeller ? (
          <button
            onClick={() => switchTab('seller')}
            className={cn(
              'flex items-center gap-1.5 px-3.5 py-2 rounded-full text-sm font-semibold whitespace-nowrap transition-colors border',
              activeProfile === 'seller'
                ? 'bg-amber-500 text-white border-amber-500'
                : 'bg-white text-amber-700 border-amber-200 hover:border-amber-400'
            )}
          >
            <Tag className="w-3.5 h-3.5" />
            Seller
          </button>
        ) : (
          <button
            onClick={() => setOpenModal('seller')}
            className="flex items-center gap-1.5 px-3.5 py-2 rounded-full text-sm font-semibold whitespace-nowrap border border-dashed border-amber-300 text-amber-600 hover:bg-amber-50 transition-colors"
          >
            <Plus className="w-3.5 h-3.5" />
            Start Selling
          </button>
        )}

        {/* Provider */}
        {hasProvider ? (
          <button
            onClick={() => switchTab('provider')}
            className={cn(
              'flex items-center gap-1.5 px-3.5 py-2 rounded-full text-sm font-semibold whitespace-nowrap transition-colors border',
              activeProfile === 'provider'
                ? 'bg-indigo-600 text-white border-indigo-600'
                : 'bg-white text-indigo-700 border-indigo-200 hover:border-indigo-400'
            )}
          >
            <Wrench className="w-3.5 h-3.5" />
            My Services
          </button>
        ) : (
          <button
            onClick={() => setOpenModal('provider')}
            className="flex items-center gap-1.5 px-3.5 py-2 rounded-full text-sm font-semibold whitespace-nowrap border border-dashed border-indigo-300 text-indigo-600 hover:bg-indigo-50 transition-colors"
          >
            <Plus className="w-3.5 h-3.5" />
            List a Service
          </button>
        )}

        {/* Business */}
        {hasBusiness ? (
          <button
            onClick={() => switchTab('business')}
            className={cn(
              'flex items-center gap-1.5 px-3.5 py-2 rounded-full text-sm font-semibold whitespace-nowrap transition-colors border',
              activeProfile === 'business'
                ? 'bg-teal-600 text-white border-teal-600'
                : 'bg-white text-teal-700 border-teal-200 hover:border-teal-400'
            )}
          >
            <Building2 className="w-3.5 h-3.5" />
            My Business
          </button>
        ) : (
          <button
            onClick={() => setOpenModal('business')}
            className="flex items-center gap-1.5 px-3.5 py-2 rounded-full text-sm font-semibold whitespace-nowrap border border-dashed border-teal-300 text-teal-600 hover:bg-teal-50 transition-colors"
          >
            <Plus className="w-3.5 h-3.5" />
            List Business
          </button>
        )}
      </div>

      {openModal && (
        <ActivateModal
          label={MODAL_CONFIG[openModal].label}
          description={MODAL_CONFIG[openModal].description}
          onConfirm={() => handleActivate(openModal)}
          onClose={() => setOpenModal(null)}
        />
      )}
    </>
  )
}
