'use client'

import { useEffect } from 'react'

interface ErrorProps {
  error: Error & { digest?: string }
  reset: () => void
}

export default function Error({ error, reset }: ErrorProps) {
  useEffect(() => {
    console.error(error)
  }, [error])

  return (
    <div className="min-h-screen bg-surface flex items-center justify-center px-4">
      <div className="text-center max-w-md">
        <div className="text-6xl font-display font-bold text-error mb-4">Oops!</div>
        <h1 className="text-2xl font-display font-semibold text-dark mb-2">
          Something went wrong
        </h1>
        <p className="text-muted mb-8">
          We ran into an unexpected error. Please try again.
        </p>
        <button
          onClick={reset}
          className="inline-flex items-center justify-center px-6 py-3 bg-primary text-white rounded-button font-medium hover:bg-primary-600 transition-colors"
        >
          Try again
        </button>
      </div>
    </div>
  )
}
