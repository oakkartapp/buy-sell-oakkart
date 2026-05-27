'use client'

// Supabase Dashboard → Authentication → Providers → Email:
// "Enable Email provider" = ON
// "Confirm email" = OFF (OTP flow, not magic link)
// Email OTP expiry = 3600 seconds

import { useState, useRef } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { ArrowRight, ArrowLeft } from 'lucide-react'
import toast from 'react-hot-toast'
import { createClient as createBrowserClient } from '@/lib/supabase/client'
import { cn } from '@/lib/utils/cn'
import Spinner from '@/components/ui/Spinner'
import OTPInputBoxes from './OTPInputBoxes'

type Step = 'input' | 'otp' | 'profile'

const LOGIN_METHODS = [
  { value: 'phone' as const, label: '📱 Mobile' },
  { value: 'email' as const, label: '📧 Email' },
]

const QUICK_CITIES = ['Mumbai', 'Pune', 'Delhi', 'Bangalore']

interface OTPLoginFormProps {
  hideHeader?: boolean
  mode?: 'page' | 'modal'
  defaultMethod?: 'phone' | 'email'
  onSuccess?: () => void
  onBack?: () => void
}

export default function OTPLoginForm({
  hideHeader = false,
  mode = 'page',
  defaultMethod = 'phone',
  onSuccess,
  onBack,
}: OTPLoginFormProps) {
  const router = useRouter()
  const [step, setStep] = useState<Step>('input')
  const [loginMethod, setLoginMethod] = useState<'phone' | 'email'>(defaultMethod)
  const [phone, setPhone] = useState('')
  const [email, setEmail] = useState('')
  const [otpValue, setOtpValue] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [countdown, setCountdown] = useState(0)
  const countdownRef = useRef<ReturnType<typeof setInterval> | null>(null)

  // New-user profile fields (modal mode inline step)
  const [profileName, setProfileName] = useState('')
  const [profileCity, setProfileCity] = useState('')
  const [newUserId, setNewUserId] = useState<string | null>(null)

  const isValidPhone = /^[6-9]\d{9}$/.test(phone)
  const isValidEmail = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)

  const startCountdown = () => {
    if (countdownRef.current) clearInterval(countdownRef.current)
    setCountdown(30)
    countdownRef.current = setInterval(() => {
      setCountdown((prev) => {
        if (prev <= 1) {
          clearInterval(countdownRef.current!)
          countdownRef.current = null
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
      if (loginMethod === 'phone') {
        const { error: otpError } = await supabase.auth.signInWithOtp({
          phone: `+91${phone}`,
          options: { channel: 'sms' },
        })
        if (otpError) throw otpError
      } else {
        const { error: otpError } = await supabase.auth.signInWithOtp({
          email,
          options: { shouldCreateUser: true },
        })
        if (otpError) throw otpError
      }
      setStep('otp')
      startCountdown()
      toast.success(loginMethod === 'phone' ? 'OTP sent!' : `We sent a 6-digit code to ${email}`)
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Failed to send OTP')
    } finally {
      setLoading(false)
    }
  }

  const verifyOTP = async () => {
    setError(null)
    setLoading(true)
    try {
      const supabase = createBrowserClient()
      let userId: string | undefined
      if (loginMethod === 'phone') {
        const { data, error: verifyError } = await supabase.auth.verifyOtp({
          phone: `+91${phone}`,
          token: otpValue,
          type: 'sms',
        })
        if (verifyError) throw verifyError
        userId = data.user?.id
      } else {
        const { data, error: verifyError } = await supabase.auth.verifyOtp({
          email,
          token: otpValue,
          type: 'email',
        })
        if (verifyError) throw verifyError
        userId = data.user?.id
      }

      if (!userId) throw new Error('Authentication failed. Please try again.')

      // Check existing user row
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      const { data: existingUser } = await (supabase as any)
        .from('users')
        .select('id, name')
        .eq('id', userId)
        .maybeSingle()

      const typedUser = existingUser as { id: string; name: string | null } | null
      // rowExists = DB row is present; isNewUser = has no display name yet
      const rowExists = !!typedUser
      const isNewUser = !typedUser?.name

      if (!rowExists) {
        // Brand-new user — safe to INSERT; never upsert/overwrite an existing row
        // (upsert would zero out phone or email depending on login method used)
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        await (supabase as any)
          .from('users')
          .insert({
            id: userId,
            phone: loginMethod === 'phone' ? `+91${phone}` : null,
            email: loginMethod === 'email' ? email : null,
            user_type: 'buyer',
          })
      }

      if (mode === 'modal') {
        if (isNewUser) {
          setNewUserId(userId)
          setStep('profile')
        } else {
          // Ensure seller_profiles row exists
          // eslint-disable-next-line @typescript-eslint/no-explicit-any
          await (supabase as any)
            .from('seller_profiles')
            .upsert({ user_id: userId }, { onConflict: 'user_id' })
          toast.success('Logged in successfully!')
          onSuccess?.()
        }
      } else {
        // Page mode: create seller_profiles and navigate
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        await (supabase as any)
          .from('seller_profiles')
          .upsert({ user_id: userId }, { onConflict: 'user_id' })
        toast.success(isNewUser ? 'Welcome to Oakkart!' : 'Logged in successfully!')
        const raw = new URLSearchParams(window.location.search).get('redirect')
        const dest = raw?.startsWith('/') && !raw.startsWith('//') ? raw : isNewUser ? '/post' : '/dashboard'
        router.push(dest)
        router.refresh()
      }
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Invalid OTP. Please try again.')
    } finally {
      setLoading(false)
    }
  }

  const handleProfileSave = async () => {
    if (!profileName.trim() || !newUserId) return
    setLoading(true)
    try {
      const supabase = createBrowserClient()

      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      const { error: updateErr } = await (supabase as any)
        .from('users')
        .update({ name: profileName.trim(), city: profileCity || null })
        .eq('id', newUserId)
      if (updateErr) throw updateErr

      // Ensure seller_profiles row exists
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      await (supabase as any)
        .from('seller_profiles')
        .upsert({ user_id: newUserId }, { onConflict: 'user_id' })

      toast.success('Welcome to Oakkart!')
      router.refresh()
      onSuccess?.()
    } catch {
      toast.error('Failed to save. Try again.')
    } finally {
      setLoading(false)
    }
  }

  // ─── PROFILE STEP (modal only) ────────────────────────────────────────────
  if (step === 'profile') {
    return (
      <div>
        <h2 className="font-display font-bold text-xl text-gray-900 mb-1">One last step</h2>
        <p className="text-gray-500 text-sm mb-5">Tell us a bit about yourself</p>

        <div className="mb-4">
          <label className="text-sm font-medium text-gray-700 mb-1.5 block">Your Name *</label>
          <input
            type="text"
            value={profileName}
            onChange={(e) => setProfileName(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && profileName.trim() && handleProfileSave()}
            placeholder="Full name"
            autoFocus
            className="w-full border border-gray-300 rounded-xl px-4 py-3 text-sm focus:outline-none focus:border-primary focus:ring-2 focus:ring-primary/10 min-h-[44px]"
          />
        </div>

        <div className="mb-5">
          <label className="text-sm font-medium text-gray-700 mb-2 block">Your City</label>
          <div className="grid grid-cols-2 gap-2">
            {QUICK_CITIES.map((c) => (
              <button
                key={c}
                type="button"
                onClick={() => setProfileCity(c)}
                className={cn(
                  'py-2.5 rounded-xl border text-sm font-medium transition-all min-h-[44px]',
                  profileCity === c
                    ? 'border-primary bg-primary/5 text-primary'
                    : 'border-gray-200 text-gray-700 hover:border-gray-300'
                )}
              >
                {c}
              </button>
            ))}
          </div>
        </div>

        <button
          onClick={handleProfileSave}
          disabled={!profileName.trim() || loading}
          className="w-full bg-primary hover:bg-primary/90 disabled:opacity-50 text-white font-semibold py-3 rounded-xl transition-colors min-h-[44px] flex items-center justify-center gap-2"
        >
          {loading ? <><Spinner size="sm" /> Saving...</> : 'Start Exploring →'}
        </button>
      </div>
    )
  }

  // ─── INPUT STEP ───────────────────────────────────────────────────────────
  if (step === 'input') {
    return (
      <div>
        {mode === 'modal' && onBack && (
          <button
            onClick={onBack}
            className="flex items-center gap-1 text-sm text-gray-500 hover:text-gray-700 mb-4"
          >
            <ArrowLeft className="w-4 h-4" />
            Back
          </button>
        )}

        {!hideHeader && mode === 'page' && (
          <>
            <h1 className="font-display font-bold text-2xl text-gray-900 mb-1">
              Welcome to Oakkart
            </h1>
            <p className="text-gray-500 text-sm mb-5">Login or create your account</p>
          </>
        )}

        {/* Method tabs — only in page mode */}
        {mode === 'page' && (
          <div className="flex bg-gray-100 rounded-xl p-1 mb-5">
            {LOGIN_METHODS.map((method) => (
              <button
                key={method.value}
                type="button"
                onClick={() => { setLoginMethod(method.value); setError(null) }}
                className={cn(
                  'flex-1 py-2 rounded-lg text-sm font-medium transition-all',
                  loginMethod === method.value
                    ? 'bg-white text-gray-900 shadow-sm'
                    : 'text-gray-500'
                )}
              >
                {method.label}
              </button>
            ))}
          </div>
        )}

        {/* Modal header */}
        {mode === 'modal' && (
          <h2 className="font-display font-bold text-xl text-gray-900 mb-4">
            {loginMethod === 'phone' ? 'Enter your phone number' : 'Enter your email'}
          </h2>
        )}

        {loginMethod === 'phone' ? (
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
                onKeyDown={(e) => e.key === 'Enter' && isValidPhone && sendOTP()}
                placeholder="Enter 10-digit mobile number"
                maxLength={10}
                autoFocus={mode === 'modal'}
                className="flex-1 border border-gray-300 rounded-r-xl px-4 py-3 text-sm focus:outline-none focus:border-primary focus:ring-2 focus:ring-primary/10 min-h-[44px]"
              />
            </div>
            {phone.length === 10 && !isValidPhone && (
              <p className="text-red-500 text-xs mt-1.5">
                Please enter a valid Indian mobile number
              </p>
            )}
          </div>
        ) : (
          <div className="mb-4">
            <label className="block text-sm font-medium text-gray-700 mb-1.5">
              Email Address
            </label>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && isValidEmail && sendOTP()}
              placeholder="Enter your email address"
              autoFocus={mode === 'modal'}
              className="w-full border border-gray-300 rounded-xl px-4 py-3 text-sm focus:outline-none focus:border-primary focus:ring-2 focus:ring-primary/10 min-h-[44px]"
            />
          </div>
        )}

        {error && <p className="text-red-500 text-xs mt-1.5 mb-3">{error}</p>}

        <button
          onClick={sendOTP}
          disabled={(loginMethod === 'phone' ? !isValidPhone : !isValidEmail) || loading}
          className="w-full bg-primary hover:bg-primary/90 disabled:opacity-50 disabled:cursor-not-allowed text-white font-semibold py-3 rounded-xl transition-colors flex items-center justify-center gap-2 min-h-[44px]"
        >
          {loading ? (
            <><Spinner size="sm" /> Sending...</>
          ) : (
            <>Send OTP <ArrowRight className="w-4 h-4" /></>
          )}
        </button>

        {mode === 'page' && (
          <p className="text-xs text-gray-400 text-center mt-4">
            By continuing you agree to our{' '}
            <Link href="/terms" className="text-primary hover:underline">Terms</Link>{' '}
            &amp;{' '}
            <Link href="/privacy" className="text-primary hover:underline">Privacy Policy</Link>
          </p>
        )}
      </div>
    )
  }

  // ─── OTP STEP ─────────────────────────────────────────────────────────────
  if (step === 'otp') {
    const emailDomain = email.split('@')[1] ?? ''
    const maskedEmail = `${email.slice(0, 3)}***@${emailDomain}`

    return (
      <div>
        <button
          onClick={() => { setStep('input'); setOtpValue(''); setError(null) }}
          className="flex items-center gap-1 text-sm text-gray-500 hover:text-gray-700 mb-6"
        >
          <ArrowLeft className="w-4 h-4" />
          {loginMethod === 'phone' ? 'Change number' : 'Change email'}
        </button>

        <h2 className="font-display font-bold text-xl text-gray-900 mb-1">Enter OTP</h2>
        <p className="text-gray-500 text-sm mb-6">
          {loginMethod === 'phone'
            ? `Sent to +91 ${phone.slice(0, 2)}XXXXXX${phone.slice(-2)}`
            : `Sent to ${maskedEmail}`}
        </p>

        <OTPInputBoxes value={otpValue} onChange={setOtpValue} />

        {error && <p className="text-red-500 text-xs mt-2">{error}</p>}

        <button
          onClick={verifyOTP}
          disabled={otpValue.length !== 6 || loading}
          className="w-full bg-primary hover:bg-primary/90 disabled:opacity-50 text-white font-semibold py-3 rounded-xl transition-colors mt-4 flex items-center justify-center gap-2 min-h-[44px]"
        >
          {loading ? (
            <><Spinner size="sm" /> Verifying...</>
          ) : (
            'Verify OTP'
          )}
        </button>

        <div className="text-center mt-4">
          {countdown > 0 ? (
            <p className="text-sm text-gray-500">Resend in {countdown}s</p>
          ) : (
            <button onClick={sendOTP} className="text-sm text-primary hover:underline font-medium">
              Resend OTP
            </button>
          )}
        </div>
      </div>
    )
  }
}
