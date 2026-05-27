'use client'

import { useState, useEffect } from 'react'
import { CheckCircle, Users } from 'lucide-react'
import toast from 'react-hot-toast'
import { createClient } from '@/lib/supabase/client'

// Update these URLs when the city-specific Facebook groups are created
const FACEBOOK_GROUPS: Record<string, string> = {
  mumbai: 'https://www.facebook.com/groups/oakkart.mumbai',
  pune: 'https://www.facebook.com/groups/oakkart.pune',
  delhi: 'https://www.facebook.com/groups/oakkart.delhi',
  bangalore: 'https://www.facebook.com/groups/oakkart.bangalore',
}
const DEFAULT_GROUP_URL = 'https://www.facebook.com/groups/oakkart'

interface CommunityVerificationProps {
  userId: string
  isVerified: boolean
  city?: string | null
}

type FlowStep = 'loading' | 'idle' | 'form' | 'pending'

export function CommunityVerification({ userId, isVerified, city }: CommunityVerificationProps) {
  const [step, setStep] = useState<FlowStep>('loading')
  const [fbName, setFbName] = useState('')
  const [fbUrl, setFbUrl] = useState('')
  const [loading, setLoading] = useState(false)

  const groupUrl = FACEBOOK_GROUPS[city?.toLowerCase() ?? ''] ?? DEFAULT_GROUP_URL

  // On mount: check DB for an existing pending request so state survives page refresh
  useEffect(() => {
    if (isVerified) { setStep('idle'); return }
    const check = async () => {
      try {
        const supabase = createClient()
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        const { data } = await (supabase as any)
          .from('reports')
          .select('id')
          .eq('reporter_id', userId)
          .eq('reason', 'community_verification_request')
          .eq('status', 'pending')
          .maybeSingle()
        setStep(data ? 'pending' : 'idle')
      } catch {
        setStep('idle')
      }
    }
    check()
  }, [userId, isVerified])

  const handleSubmit = async () => {
    if (!fbName.trim()) return
    if (fbName.trim().length > 100) {
      toast.error('Name is too long (max 100 characters)')
      return
    }
    if (fbUrl.trim() && !/^https:\/\//i.test(fbUrl.trim())) {
      toast.error('Profile URL must start with https://')
      return
    }
    setLoading(true)
    try {
      const supabase = createClient()
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      const { error } = await (supabase as any).from('reports').insert({
        reporter_id: userId,
        listing_id: null,
        reason: 'community_verification_request',
        description: JSON.stringify({ fb_name: fbName.trim(), fb_url: fbUrl.trim() || null }),
        status: 'pending',
      })
      if (error) throw error
      setStep('pending')
      toast.success('Request submitted!')
    } catch {
      toast.error('Failed to submit. Try again.')
    } finally {
      setLoading(false)
    }
  }

  if (isVerified) {
    return (
      <div className="flex items-center gap-3 bg-blue-50 border border-blue-200 rounded-2xl p-4">
        <CheckCircle className="w-5 h-5 text-blue-600 shrink-0" />
        <div>
          <p className="font-semibold text-sm text-gray-900">Community Trusted ✓</p>
          <p className="text-xs text-gray-500">Your Facebook group membership has been verified</p>
        </div>
      </div>
    )
  }

  if (step === 'loading') {
    return <div className="h-20 bg-gray-50 border border-gray-100 rounded-2xl animate-pulse" />
  }

  if (step === 'pending') {
    return (
      <div className="bg-blue-50 border border-blue-200 rounded-2xl p-4 flex items-center gap-3">
        <div className="w-8 h-8 bg-blue-100 rounded-xl flex items-center justify-center shrink-0">
          <Users className="w-4 h-4 text-blue-600" />
        </div>
        <div>
          <p className="font-semibold text-sm text-gray-900">Verification Pending</p>
          <p className="text-xs text-gray-500">Usually verified within 2-4 hours during 10am–8pm</p>
        </div>
      </div>
    )
  }

  if (step === 'form') {
    return (
      <div className="bg-blue-50 border border-blue-200 rounded-2xl p-5 space-y-4">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 bg-blue-100 rounded-xl flex items-center justify-center shrink-0">
            <Users className="w-5 h-5 text-blue-600" />
          </div>
          <div>
            <h3 className="font-semibold text-sm text-gray-900">Confirm your membership</h3>
            <p className="text-xs text-gray-500 mt-0.5">We'll verify and approve within 2-4 hours</p>
          </div>
        </div>

        <div>
          <label className="block text-xs font-medium text-gray-700 mb-1">
            Your name in the Facebook group *
          </label>
          <input
            type="text"
            value={fbName}
            maxLength={100}
            onChange={(e) => setFbName(e.target.value)}
            placeholder="e.g. Rahul Sharma"
            className="w-full border border-gray-300 rounded-xl px-3 py-2.5 text-sm focus:outline-none focus:border-primary focus:ring-2 focus:ring-primary/10"
          />
        </div>

        <div>
          <label className="block text-xs font-medium text-gray-700 mb-1">
            Facebook profile URL (optional)
          </label>
          <input
            type="url"
            value={fbUrl}
            onChange={(e) => setFbUrl(e.target.value)}
            placeholder="https://facebook.com/yourprofile"
            className="w-full border border-gray-300 rounded-xl px-3 py-2.5 text-sm focus:outline-none focus:border-primary focus:ring-2 focus:ring-primary/10"
          />
        </div>

        <div className="flex gap-3">
          <button
            onClick={() => setStep('idle')}
            className="flex-1 border border-gray-200 text-gray-600 font-semibold text-sm py-2.5 rounded-xl hover:bg-gray-50 transition-colors"
          >
            Cancel
          </button>
          <button
            onClick={handleSubmit}
            disabled={!fbName.trim() || loading}
            className="flex-1 bg-blue-600 hover:bg-blue-700 disabled:opacity-60 text-white font-semibold text-sm py-2.5 rounded-xl transition-colors"
          >
            {loading ? 'Submitting...' : 'Submit Request'}
          </button>
        </div>
      </div>
    )
  }

  // idle
  return (
    <div className="bg-blue-50 border border-blue-200 rounded-2xl p-5">
      <div className="flex items-center gap-3 mb-3">
        <div className="w-10 h-10 bg-blue-100 rounded-xl flex items-center justify-center shrink-0">
          <Users className="w-5 h-5 text-blue-600" />
        </div>
        <div>
          <h3 className="font-semibold text-sm text-gray-900">Get Community Trusted Badge</h3>
          <p className="text-xs text-gray-500 mt-0.5">Members get 3× more responses</p>
        </div>
      </div>

      <p className="text-sm text-gray-700 mb-4">
        Are you in the Oakkart Buy-Sell Facebook group? Verify your membership to get the{' '}
        <strong>Community Trusted ✓</strong> badge on all your listings.
      </p>

      <div className="flex gap-3">
        <a
          href={groupUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="flex-1 border border-blue-300 text-blue-700 font-semibold text-sm py-2.5 rounded-xl text-center hover:bg-blue-100 transition-colors"
        >
          View Group →
        </a>
        <button
          onClick={() => setStep('form')}
          className="flex-1 bg-blue-600 hover:bg-blue-700 text-white font-semibold text-sm py-2.5 rounded-xl transition-colors"
        >
          I&apos;m a Member
        </button>
      </div>

      <p className="text-xs text-gray-500 mt-3 text-center">
        Usually verified within 2-4 hours during 10am–8pm
      </p>
    </div>
  )
}
