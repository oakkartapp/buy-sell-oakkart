'use client'

import GoogleLoginButton from './GoogleLoginButton'
import OTPLoginForm from './OTPLoginForm'

export default function LoginCard() {
  return (
    <>
      <h1 className="font-display font-bold text-2xl text-gray-900 mb-1">
        Welcome to Oakkart
      </h1>
      <p className="text-gray-500 text-sm mb-5">Login or create your account</p>

      <GoogleLoginButton />

      <div className="relative my-5">
        <div className="absolute inset-0 flex items-center">
          <div className="w-full border-t border-gray-200" />
        </div>
        <div className="relative flex justify-center text-sm">
          <span className="px-3 bg-white text-gray-400">or</span>
        </div>
      </div>

      <OTPLoginForm hideHeader />
    </>
  )
}
