'use client'

import { useEffect, useRef } from 'react'
import { cn } from '@/lib/utils/cn'

interface AdSlotProps {
  slot: string
  format?: 'auto' | 'rectangle' | 'banner' | 'leaderboard'
  className?: string
  label?: boolean
}

declare global {
  interface Window {
    adsbygoogle: unknown[]
  }
}

export default function AdSlot({
  slot,
  format = 'auto',
  className,
  label = true,
}: AdSlotProps) {
  const adRef = useRef<HTMLModElement>(null)
  const clientId = process.env.NEXT_PUBLIC_ADSENSE_CLIENT_ID

  useEffect(() => {
    if (!clientId) return
    try {
      ;(window.adsbygoogle = window.adsbygoogle || []).push({})
    } catch {
      // AdSense not loaded yet
    }
  }, [clientId])

  if (!clientId) return null

  return (
    <div className={cn('relative overflow-hidden', className)}>
      {label && (
        <p className="text-center text-xs text-muted mb-1">Advertisement</p>
      )}
      <ins
        ref={adRef}
        className="adsbygoogle block"
        data-ad-client={clientId}
        data-ad-slot={slot}
        data-ad-format={format}
        data-full-width-responsive="true"
      />
    </div>
  )
}
