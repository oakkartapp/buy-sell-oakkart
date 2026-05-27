'use client'

import { useEffect, useMemo, useState, useTransition } from 'react'
import { useRouter } from 'next/navigation'
import { Building2, ArrowRight, Loader2, CheckCircle } from 'lucide-react'
import toast from 'react-hot-toast'
import { createClient } from '@/lib/supabase/client'
import { activateBusinessProfile } from '@/lib/profiles/activateProfile'

type PageState = 'loading' | 'not_logged_in' | 'activate' | 'already_business'

export default function ListYourBusinessPage() {
  const supabase = useMemo(() => createClient(), [])
  const router = useRouter()
  const [pageState, setPageState] = useState<PageState>('loading')
  const [userName, setUserName] = useState('')
  const [userCity, setUserCity] = useState('')
  const [userId, setUserId] = useState('')
  const [isPending, startTransition] = useTransition()

  useEffect(() => {
    const check = async () => {
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      const { data: { user } } = await (supabase as any).auth.getUser()
      if (!user) { setPageState('not_logged_in'); return }

      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      const { data: profile } = await (supabase as any)
        .from('users')
        .select('name, city, has_business_profile')
        .eq('id', user.id)
        .maybeSingle()

      if (profile?.has_business_profile) {
        router.replace('/dashboard/business/setup')
        return
      }

      setUserId(user.id)
      setUserName(profile?.name ?? '')
      setUserCity(profile?.city ?? 'mumbai')
      setPageState('activate')
    }
    check()
  }, [supabase, router])

  const handleActivate = () => {
    startTransition(async () => {
      const result = await activateBusinessProfile(userId, userName, userCity)
      if (!result.success) {
        toast.error(result.error ?? 'Activation failed. Try again.')
        return
      }
      toast.success('Business profile activated!')
      router.push('/dashboard/business/setup')
    })
  }

  if (pageState === 'loading') {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <Loader2 className="w-6 h-6 animate-spin text-teal-600" />
      </div>
    )
  }

  if (pageState === 'not_logged_in') {
    return (
      <div className="min-h-[60vh] flex items-center justify-center px-4">
        <div className="bg-white rounded-2xl border border-gray-200 shadow-sm p-8 max-w-sm w-full text-center">
          <div className="w-14 h-14 bg-teal-50 rounded-2xl flex items-center justify-center mx-auto mb-4">
            <Building2 className="w-7 h-7 text-teal-600" />
          </div>
          <h1 className="font-display font-bold text-2xl text-gray-900 mb-2">List Your Business</h1>
          <p className="text-sm text-gray-500 mb-6">
            Reach B2B buyers across India. List products, showcase your factory, get verified.
          </p>
          <div className="space-y-3 text-left mb-6">
            {[
              'Pan-India reach for wholesale buyers',
              'Showcase products with MOQ & pricing',
              'Direct WhatsApp inquiries — no middleman',
              'Verified Supplier badge builds trust',
            ].map((item) => (
              <div key={item} className="flex items-center gap-2">
                <CheckCircle className="w-4 h-4 text-green-500 shrink-0" />
                <span className="text-sm text-gray-700">{item}</span>
              </div>
            ))}
          </div>
          <a
            href={`/login?redirect=/list-your-business`}
            className="w-full bg-teal-600 hover:bg-teal-700 text-white font-semibold py-3 rounded-xl transition-colors flex items-center justify-center gap-2"
          >
            Login to Get Started <ArrowRight className="w-4 h-4" />
          </a>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-[60vh] flex items-center justify-center px-4">
      <div className="bg-white rounded-2xl border border-gray-200 shadow-sm p-8 max-w-sm w-full text-center">
        <div className="w-14 h-14 bg-teal-50 rounded-2xl flex items-center justify-center mx-auto mb-4">
          <Building2 className="w-7 h-7 text-teal-600" />
        </div>
        <h1 className="font-display font-bold text-2xl text-gray-900 mb-2">List Your Business</h1>
        <p className="text-sm text-gray-500 mb-2">
          Hi {userName || 'there'}! Activate your business profile — takes 2 minutes.
        </p>
        <p className="text-xs text-gray-400 mb-6">
          Your existing buyer/seller account stays intact. One account, multiple profiles.
        </p>
        <div className="space-y-3 text-left mb-6">
          {[
            'Pan-India reach for wholesale buyers',
            'Add products with MOQ & pricing',
            'Direct WhatsApp — no commissions',
          ].map((item) => (
            <div key={item} className="flex items-center gap-2">
              <CheckCircle className="w-4 h-4 text-green-500 shrink-0" />
              <span className="text-sm text-gray-700">{item}</span>
            </div>
          ))}
        </div>
        <button
          onClick={handleActivate}
          disabled={isPending}
          className="w-full bg-teal-600 hover:bg-teal-700 disabled:opacity-60 text-white font-semibold py-3 rounded-xl transition-colors flex items-center justify-center gap-2"
        >
          {isPending ? <Loader2 className="w-4 h-4 animate-spin" /> : null}
          Activate Business Profile <ArrowRight className="w-4 h-4" />
        </button>
      </div>
    </div>
  )
}
