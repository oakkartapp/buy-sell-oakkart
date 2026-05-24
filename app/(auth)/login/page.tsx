import type { Metadata } from 'next'
import Link from 'next/link'
import { Shield } from 'lucide-react'
import OTPLoginForm from '@/components/auth/OTPLoginForm'

export const metadata: Metadata = {
  title: 'Login — Oakkart',
  description: 'Login to your Oakkart account',
  robots: { index: false, follow: false },
}

export default function LoginPage() {
  return (
    <div className="flex flex-col items-center w-full max-w-md">
      <Link href="/" className="flex items-center gap-2 mb-8">
        <div className="w-9 h-9 bg-primary rounded-xl flex items-center justify-center">
          <span className="text-white font-display font-bold">O</span>
        </div>
        <span className="font-display font-bold text-xl text-gray-900">Oakkart</span>
      </Link>

      <div className="bg-white rounded-2xl shadow-xl border border-gray-100 p-8 w-full">
        <OTPLoginForm />
      </div>

      <p className="text-sm text-gray-500 mt-6 text-center flex items-center gap-2">
        <Shield className="w-4 h-4 text-primary" />
        Trusted by 31,000+ community members
      </p>
    </div>
  )
}
