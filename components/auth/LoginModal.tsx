'use client'

import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { X } from 'lucide-react'
import toast from 'react-hot-toast'
import { createClient } from '@/lib/supabase/client'
import OTPLoginForm from './OTPLoginForm'

interface LoginModalProps {
  isOpen: boolean
  onClose: () => void
  postLoginRedirect?: string
}

type ModalStep = 'choose' | 'phone' | 'email'

export default function LoginModal({ isOpen, onClose, postLoginRedirect }: LoginModalProps) {
  const router = useRouter()
  const [step, setStep] = useState<ModalStep>('choose')
  const [googleLoading, setGoogleLoading] = useState(false)

  // Reset step when modal closes
  useEffect(() => {
    if (!isOpen) {
      const t = setTimeout(() => { setStep('choose'); setGoogleLoading(false) }, 200)
      return () => clearTimeout(t)
    }
  }, [isOpen])

  // Lock body scroll while open
  useEffect(() => {
    if (isOpen) {
      document.body.style.overflow = 'hidden'
    } else {
      document.body.style.overflow = ''
    }
    return () => { document.body.style.overflow = '' }
  }, [isOpen])

  // Close on Escape key
  useEffect(() => {
    if (!isOpen) return
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') onClose() }
    document.addEventListener('keydown', onKey)
    return () => document.removeEventListener('keydown', onKey)
  }, [isOpen, onClose])

  const handleGoogleLogin = async () => {
    setGoogleLoading(true)
    try {
      const supabase = createClient()
      // postLoginRedirect only comes from our own code (hardcoded paths like '/post')
      // so it is safe to use without extra sanitisation
      const redirectPath = postLoginRedirect ?? (window.location.pathname + window.location.search)
      const redirectTo = `${window.location.origin}/auth/callback?redirect=${encodeURIComponent(redirectPath)}`
      const { error } = await supabase.auth.signInWithOAuth({
        provider: 'google',
        options: { redirectTo },
      })
      if (error) throw error
      // Page navigates away; setGoogleLoading stays true intentionally
    } catch {
      toast.error('Could not connect with Google. Try again.')
      setGoogleLoading(false)
    }
  }

  const handleSuccess = () => {
    onClose()
    if (postLoginRedirect) {
      // Full navigation — picks up fresh session for server components
      window.location.href = postLoginRedirect
    } else {
      // Stay on page but refresh server components so they see the new session
      router.refresh()
    }
  }

  if (!isOpen) return null

  return (
    <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center">
      {/* Backdrop */}
      <div
        className="absolute inset-0 bg-black/50 backdrop-blur-[2px]"
        onClick={onClose}
      />

      {/* Sheet (mobile bottom) / Modal (desktop center) */}
      <div className="relative bg-white w-full sm:max-w-sm sm:rounded-2xl rounded-t-2xl shadow-2xl p-6 pb-8 sm:pb-6">
        <button
          onClick={onClose}
          className="absolute top-4 right-4 p-1.5 hover:bg-gray-100 rounded-lg transition-colors"
          aria-label="Close"
        >
          <X className="w-4 h-4 text-gray-500" />
        </button>

        {/* Drag handle — mobile only */}
        <div className="sm:hidden w-10 h-1 bg-gray-200 rounded-full mx-auto mb-5" />

        {step === 'choose' && (
          <>
            <h2 className="font-display font-bold text-xl text-gray-900 mb-1">
              Welcome to Oakkart
            </h2>
            <p className="text-sm text-gray-500 mb-6">Login or create your free account</p>

            <button
              onClick={() => setStep('phone')}
              className="w-full bg-primary hover:bg-primary/90 text-white font-semibold py-3 rounded-xl mb-3 transition-colors min-h-[44px]"
            >
              📱 Continue with Phone
            </button>

            <button
              onClick={handleGoogleLogin}
              disabled={googleLoading}
              className="w-full border-2 border-gray-200 hover:border-gray-300 hover:bg-gray-50 disabled:opacity-60 text-gray-700 font-semibold py-3 rounded-xl mb-5 transition-all flex items-center justify-center gap-2.5 min-h-[44px]"
            >
              {googleLoading ? (
                <span className="text-sm">Redirecting...</span>
              ) : (
                <>
                  <svg viewBox="0 0 24 24" className="w-5 h-5 shrink-0" aria-hidden="true">
                    <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"/>
                    <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"/>
                    <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"/>
                    <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"/>
                  </svg>
                  Continue with Google
                </>
              )}
            </button>

            <div className="text-center">
              <button
                onClick={() => setStep('email')}
                className="text-sm text-gray-500 hover:text-primary transition-colors"
              >
                Login with Email →
              </button>
            </div>

            <p className="text-xs text-gray-400 text-center mt-5">
              By continuing you agree to our{' '}
              <a href="/terms" className="hover:underline">Terms</a>{' '}
              &amp;{' '}
              <a href="/privacy" className="hover:underline">Privacy Policy</a>
            </p>
          </>
        )}

        {(step === 'phone' || step === 'email') && (
          <OTPLoginForm
            mode="modal"
            defaultMethod={step}
            onSuccess={handleSuccess}
            onBack={() => setStep('choose')}
          />
        )}
      </div>
    </div>
  )
}
