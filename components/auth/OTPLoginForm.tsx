'use client'

import { useState } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { ArrowRight, ArrowLeft, ShoppingBag, Tag, Building2 } from 'lucide-react'
import toast from 'react-hot-toast'
import { createClient as createBrowserClient } from '@/lib/supabase/client'
import { cn } from '@/lib/utils/cn'
import Spinner from '@/components/ui/Spinner'
import OTPInputBoxes from './OTPInputBoxes'

type Step = 'phone' | 'otp' | 'profile'

interface ProfileData {
  name: string
  city: string
  userType: string
}

const USER_TYPE_OPTIONS = [
  { value: 'buyer', label: 'Buyer', icon: ShoppingBag },
  { value: 'seller', label: 'Seller', icon: Tag },
  { value: 'business', label: 'Business', icon: Building2 },
]

const QUICK_CITIES = ['Mumbai', 'Pune', 'Delhi', 'Bangalore']

export default function OTPLoginForm() {
  const router = useRouter()
  const [step, setStep] = useState<Step>('phone')
  const [phone, setPhone] = useState('')
  const [otpValue, setOtpValue] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [countdown, setCountdown] = useState(0)
  const [profileData, setProfileData] = useState<ProfileData>({
    name: '',
    city: '',
    userType: '',
  })

  const startCountdown = () => {
    setCountdown(30)
    const timer = setInterval(() => {
      setCountdown((prev) => {
        if (prev <= 1) {
          clearInterval(timer)
          return 0
        }
        return prev - 1
      })
    }, 1000)
  }

  const sendOTP = async () => {
    setError(null)
    setLoading(true)
    try {
      const supabase = createBrowserClient()
      const { error: otpError } = await supabase.auth.signInWithOtp({
        phone: `+91${phone}`,
        options: { channel: 'sms' },
      })
      if (otpError) throw otpError
      setStep('otp')
      startCountdown()
      toast.success('OTP sent successfully!')
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'Failed to send OTP'
      setError(msg)
    } finally {
      setLoading(false)
    }
  }

  const verifyOTP = async () => {
    setError(null)
    setLoading(true)
    try {
      const supabase = createBrowserClient()
      const { data, error: verifyError } = await supabase.auth.verifyOtp({
        phone: `+91${phone}`,
        token: otpValue,
        type: 'sms',
      })
      if (verifyError) throw verifyError

      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      const { data: profile } = await (supabase as any)
        .from('users')
        .select('id, name')
        .eq('id', data.user?.id)
        .maybeSingle()

      const typedProfile = profile as { id: string; name: string } | null
      if (!typedProfile?.name) {
        setStep('profile')
      } else {
        toast.success('Logged in successfully!')
        const raw = new URLSearchParams(window.location.search).get('redirect') || '/'
        const redirectTo = raw.startsWith('/') && !raw.startsWith('//') ? raw : '/'
        router.push(redirectTo)
      }
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'Invalid OTP. Please try again.'
      setError(msg)
    } finally {
      setLoading(false)
    }
  }

  const completeProfile = async () => {
    setLoading(true)
    try {
      const supabase = createBrowserClient()
      const {
        data: { user },
      } = await supabase.auth.getUser()

      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      const { error: upsertError } = await (supabase as any)
        .from('users')
        .upsert({
          id: user?.id,
          name: profileData.name,
          city: profileData.city,
          user_type: profileData.userType,
          phone: `+91${phone}`,
          created_at: new Date().toISOString(),
        })
      if (upsertError) throw upsertError

      if (profileData.userType === 'seller' || profileData.userType === 'business') {
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        await (supabase as any)
          .from('seller_profiles')
          .upsert({
            user_id: user?.id,
            display_name: profileData.name,
            subscription_tier: 'free',
            member_since: new Date().toISOString(),
          })
      }

      toast.success('Welcome to Oakkart!')
      const raw = new URLSearchParams(window.location.search).get('redirect') || '/'
      const redirectTo = raw.startsWith('/') && !raw.startsWith('//') ? raw : '/'
      router.push(redirectTo)
    } catch {
      toast.error('Failed to save profile. Try again.')
    } finally {
      setLoading(false)
    }
  }

  if (step === 'phone') {
    return (
      <div>
        <h1 className="font-display font-bold text-2xl text-gray-900 mb-1">
          Welcome to Oakkart
        </h1>
        <p className="text-gray-500 text-sm mb-6">Login or create your account</p>

        <div className="mb-4">
          <label className="block text-sm font-medium text-gray-700 mb-1.5">
            Mobile Number
          </label>
          <div className="flex">
            <span className="inline-flex items-center px-3 border border-r-0 border-gray-300 rounded-l-xl bg-gray-50 text-gray-600 text-sm font-medium">
              +91
            </span>
            <input
              type="tel"
              value={phone}
              onChange={(e) => {
                const val = e.target.value.replace(/\D/g, '')
                if (val.length <= 10) setPhone(val)
              }}
              onKeyDown={(e) => e.key === 'Enter' && /^[6-9]\d{9}$/.test(phone) && sendOTP()}
              placeholder="Enter 10-digit mobile number"
              maxLength={10}
              className="flex-1 border border-gray-300 rounded-r-xl px-4 py-3 text-sm focus:outline-none focus:border-primary focus:ring-2 focus:ring-primary/10 min-h-[44px]"
            />
          </div>
          {error && <p className="text-red-500 text-xs mt-1.5">{error}</p>}
        </div>

        {phone.length === 10 && !/^[6-9]\d{9}$/.test(phone) && (
          <p className="text-red-500 text-xs mt-1.5 mb-3">
            Please enter a valid Indian mobile number
          </p>
        )}

        <button
          onClick={sendOTP}
          disabled={!/^[6-9]\d{9}$/.test(phone) || loading}
          className="w-full bg-primary hover:bg-primary/90 disabled:opacity-50 disabled:cursor-not-allowed text-white font-semibold py-3 rounded-xl transition-colors flex items-center justify-center gap-2 min-h-[44px]"
        >
          {loading ? (
            <>
              <Spinner size="sm" /> Sending OTP...
            </>
          ) : (
            <>
              Send OTP <ArrowRight className="w-4 h-4" />
            </>
          )}
        </button>

        <p className="text-xs text-gray-400 text-center mt-4">
          By continuing you agree to our{' '}
          <Link href="/terms" className="text-primary hover:underline">
            Terms
          </Link>{' '}
          &amp;{' '}
          <Link href="/privacy" className="text-primary hover:underline">
            Privacy Policy
          </Link>
        </p>
      </div>
    )
  }

  if (step === 'otp') {
    return (
      <div>
        <button
          onClick={() => { setStep('phone'); setOtpValue(''); setError(null) }}
          className="flex items-center gap-1 text-sm text-gray-500 hover:text-gray-700 mb-6"
        >
          <ArrowLeft className="w-4 h-4" />
          Change number
        </button>

        <h2 className="font-display font-bold text-xl text-gray-900 mb-1">Enter OTP</h2>
        <p className="text-gray-500 text-sm mb-6">
          Sent to +91 {phone.slice(0, 2)}XXXXXX{phone.slice(-2)}
        </p>

        <OTPInputBoxes value={otpValue} onChange={setOtpValue} />

        {error && <p className="text-red-500 text-xs mt-2">{error}</p>}

        <button
          onClick={verifyOTP}
          disabled={otpValue.length !== 6 || loading}
          className="w-full bg-primary hover:bg-primary/90 disabled:opacity-50 text-white font-semibold py-3 rounded-xl transition-colors mt-4 flex items-center justify-center gap-2 min-h-[44px]"
        >
          {loading ? (
            <>
              <Spinner size="sm" /> Verifying...
            </>
          ) : (
            'Verify OTP'
          )}
        </button>

        <div className="text-center mt-4">
          {countdown > 0 ? (
            <p className="text-sm text-gray-500">Resend OTP in {countdown}s</p>
          ) : (
            <button
              onClick={sendOTP}
              className="text-sm text-primary hover:underline font-medium"
            >
              Resend OTP
            </button>
          )}
        </div>
      </div>
    )
  }

  return (
    <div>
      <h2 className="font-display font-bold text-xl text-gray-900 mb-1">Almost there!</h2>
      <p className="text-gray-500 text-sm mb-6">Tell us a bit about yourself</p>

      <div className="mb-4">
        <label className="block text-sm font-medium text-gray-700 mb-1.5">
          Your Name *
        </label>
        <input
          type="text"
          value={profileData.name}
          onChange={(e) => setProfileData((p) => ({ ...p, name: e.target.value }))}
          placeholder="Enter your full name"
          className="w-full border border-gray-300 rounded-xl px-4 py-3 text-sm focus:outline-none focus:border-primary focus:ring-2 focus:ring-primary/10 min-h-[44px]"
        />
      </div>

      <div className="mb-4">
        <label className="block text-sm font-medium text-gray-700 mb-1.5">
          Your City *
        </label>
        <div className="grid grid-cols-2 gap-2">
          {QUICK_CITIES.map((c) => (
            <button
              key={c}
              type="button"
              onClick={() => setProfileData((p) => ({ ...p, city: c.toLowerCase() }))}
              className={cn(
                'py-2.5 rounded-xl border text-sm font-medium transition-all duration-200 min-h-[44px]',
                profileData.city === c.toLowerCase()
                  ? 'border-primary bg-primary/5 text-primary'
                  : 'border-gray-200 text-gray-700 hover:border-gray-300'
              )}
            >
              {c}
            </button>
          ))}
        </div>
      </div>

      <div className="mb-6">
        <label className="block text-sm font-medium text-gray-700 mb-1.5">I am a *</label>
        <div className="grid grid-cols-3 gap-2">
          {USER_TYPE_OPTIONS.map((type) => (
            <button
              key={type.value}
              type="button"
              onClick={() => setProfileData((p) => ({ ...p, userType: type.value }))}
              className={cn(
                'flex flex-col items-center gap-1.5 py-3 rounded-xl border text-xs font-medium transition-all duration-200 min-h-[44px]',
                profileData.userType === type.value
                  ? 'border-primary bg-primary/5 text-primary'
                  : 'border-gray-200 text-gray-600 hover:border-gray-300'
              )}
            >
              <type.icon className="w-5 h-5" />
              {type.label}
            </button>
          ))}
        </div>
      </div>

      <button
        onClick={completeProfile}
        disabled={!profileData.name || !profileData.city || !profileData.userType || loading}
        className="w-full bg-primary hover:bg-primary/90 disabled:opacity-50 text-white font-semibold py-3 rounded-xl transition-colors flex items-center justify-center gap-2 min-h-[44px]"
      >
        {loading ? (
          <>
            <Spinner size="sm" /> Setting up...
          </>
        ) : (
          <>
            Complete Setup <ArrowRight className="w-4 h-4" />
          </>
        )}
      </button>
    </div>
  )
}
