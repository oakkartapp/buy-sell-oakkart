'use client'

import { useEffect, useState, useTransition } from 'react'
import { useRouter } from 'next/navigation'
import { Wrench, ArrowRight, Loader2, CheckCircle } from 'lucide-react'
import toast from 'react-hot-toast'
import { createClient } from '@/lib/supabase/client'
import { activateProviderProfile } from '@/lib/profiles/activateProfile'

type PageState = 'loading' | 'not_logged_in' | 'activate' | 'already_provider'

export default function RegisterProviderPage() {
  const router = useRouter()
  const [pageState, setPageState] = useState<PageState>('loading')
  const [userName, setUserName] = useState('')
  const [userCity, setUserCity] = useState('')
  const [userId, setUserId] = useState('')
  const [isPending, startTransition] = useTransition()

  useEffect(() => {
    const check = async () => {
      const { user, profile } = await fetch('/api/auth/me', { cache: 'no-store' }).then((r) => r.json())
      if (!user) { setPageState('not_logged_in'); return }

      // Check if service_providers row already exists
      const supabase = createClient()
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      const { data: sp } = await (supabase as any)
        .from('service_providers')
        .select('id')
        .eq('user_id', user.id)
        .maybeSingle()

      if (sp) {
        router.replace('/dashboard/provider/setup')
        return
      }

      setUserId(user.id)
      setUserName(profile?.name ?? '')
      setUserCity('mumbai')
      setPageState('activate')
    }
    check()
  }, [router])

  const handleActivate = () => {
    startTransition(async () => {
      const result = await activateProviderProfile(userId, userName, userCity)
      if (!result.success) {
        toast.error(result.error ?? 'Activation failed. Try again.')
        return
      }
      toast.success('Service profile activated!')
      router.push('/dashboard/provider/setup')
    })
  }

  if (pageState === 'loading') {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <Loader2 className="w-6 h-6 animate-spin text-indigo-600" />
      </div>
    )
  }

  if (pageState === 'not_logged_in') {
    return (
      <div className="min-h-[60vh] flex items-center justify-center px-4">
        <div className="bg-white rounded-2xl border border-gray-200 shadow-sm p-8 max-w-sm w-full text-center">
          <div className="w-14 h-14 bg-indigo-50 rounded-2xl flex items-center justify-center mx-auto mb-4">
            <Wrench className="w-7 h-7 text-indigo-600" />
          </div>
          <h1 className="font-display font-bold text-2xl text-gray-900 mb-2">List Your Service</h1>
          <p className="text-sm text-gray-500 mb-6">
            Reach thousands of customers in your area. Free to list, no commissions.
          </p>
          <div className="space-y-3 text-left mb-6">
            {[
              'Get booked by nearby customers',
              'List service packages with pricing',
              'Direct WhatsApp contact — no middleman',
              'Verified badge builds trust',
            ].map((item) => (
              <div key={item} className="flex items-center gap-2">
                <CheckCircle className="w-4 h-4 text-green-500 shrink-0" />
                <span className="text-sm text-gray-700">{item}</span>
              </div>
            ))}
          </div>
          <a
            href={`/login?redirect=/register/provider`}
            className="w-full bg-indigo-600 hover:bg-indigo-700 text-white font-semibold py-3 rounded-xl transition-colors flex items-center justify-center gap-2"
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
        <div className="w-14 h-14 bg-indigo-50 rounded-2xl flex items-center justify-center mx-auto mb-4">
          <Wrench className="w-7 h-7 text-indigo-600" />
        </div>
        <h1 className="font-display font-bold text-2xl text-gray-900 mb-2">List Your Service</h1>
        <p className="text-sm text-gray-500 mb-2">
          Hi {userName || 'there'}! Activate your service provider profile — takes 2 minutes.
        </p>
        <p className="text-xs text-gray-400 mb-6">
          Your existing buyer/seller account stays intact. One account, multiple profiles.
        </p>
        <div className="space-y-3 text-left mb-6">
          {[
            'Get booked by nearby customers',
            'Add service packages with pricing',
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
          className="w-full bg-indigo-600 hover:bg-indigo-700 disabled:opacity-60 text-white font-semibold py-3 rounded-xl transition-colors flex items-center justify-center gap-2"
        >
          {isPending ? <Loader2 className="w-4 h-4 animate-spin" /> : null}
          Activate Provider Profile <ArrowRight className="w-4 h-4" />
        </button>
      </div>
    </div>
  )
}
