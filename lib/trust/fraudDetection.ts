'use server'

import { createClient } from '@/lib/supabase/server'

const SCAM_KEYWORDS = [
  'advance payment',
  'token money before',
  'pay first then see',
  'send money first',
  'google pay advance',
  'paytm advance',
  'urgent need money',
  'selling due to loss',
  'going abroad urgently',
  'emergency sale',
  'online payment only no meeting',
  'no meeting in person',
  'send aadhaar first',
  'verification charge',
  'cod not available',
  'transfer money then pickup',
]

// Flag if listing price is below X% of category average
const PRICE_THRESHOLDS: Record<string, number> = {
  mobiles: 0.30,
  electronics: 0.25,
  vehicles: 0.35,
  property: 0.40,
  furniture: 0.20,
}

const VELOCITY_LIMIT_FREE = 3
const VELOCITY_LIMIT_HARD = 10

export interface FraudAnalysisResult {
  requiresReview: boolean
  flags: string[]
  riskScore: number
  autoReject: boolean
}

export async function analyzeListingForFraud(
  listing: {
    title: string
    description: string
    price: number
    category: string
  },
  userId: string
): Promise<FraudAnalysisResult> {
  const flags: string[] = []
  let riskScore = 0
  let autoReject = false

  try {
    const supabase = await createClient()
    const text = [listing.title, listing.description].join(' ').toLowerCase()

    // 1. Scam keywords
    const matched = SCAM_KEYWORDS.filter((kw) => text.includes(kw.toLowerCase()))
    if (matched.length > 0) {
      flags.push(`scam_keywords:${matched.join(',')}`)
      riskScore += matched.length * 15
      if (matched.length >= 2) autoReject = true
    }

    // 2. Velocity check
    const { data: velocityCount } = await (supabase as any).rpc('check_post_velocity', {
      p_user_id: userId,
    })
    const postCount = (velocityCount as unknown as number) || 0
    if (postCount > VELOCITY_LIMIT_FREE) {
      flags.push(`velocity:${postCount}_posts_24h`)
      riskScore += 25
    }
    if (postCount > VELOCITY_LIMIT_HARD) {
      autoReject = true
      flags.push('velocity:hard_limit_exceeded')
    }

    // 3. Suspicious price (compare against category average)
    if (listing.price > 0) {
      const threshold = PRICE_THRESHOLDS[listing.category]
      if (threshold) {
        const { data: priceData } = await (supabase as any)
          .from('listings')
          .select('price')
          .eq('category', listing.category)
          .eq('status', 'active')
          .gt('price', 0)
          .limit(50)

        if (priceData && (priceData as Array<{ price: number }>).length >= 10) {
          const prices = priceData as Array<{ price: number }>
          const avg = prices.reduce((s, l) => s + l.price, 0) / prices.length
          const ratio = listing.price / avg
          if (ratio < threshold) {
            const pct = Math.round((1 - ratio) * 100)
            flags.push(`suspicious_price:${pct}%_below_avg`)
            riskScore += 20
          }
        }
      }
    }

    // 4. Seller trust history
    const { data: trust } = await (supabase as any)
      .from('trust_scores')
      .select('is_banned, is_flagged, total_reports_received, velocity_violations')
      .eq('user_id', userId)
      .maybeSingle()

    if (trust?.is_banned) {
      flags.push('seller:banned')
      riskScore = 100
      autoReject = true
    }
    if (trust?.is_flagged) {
      flags.push('seller:flagged')
      riskScore += 30
    }
    if ((trust?.total_reports_received || 0) >= 3) {
      flags.push(`seller:${trust.total_reports_received}_reports`)
      riskScore += 25
    }
    if ((trust?.velocity_violations || 0) >= 2) {
      flags.push('seller:repeat_velocity_violator')
      riskScore += 20
    }
  } catch (err) {
    // Never block listing creation due to fraud check errors — log and continue
    console.error('Fraud check error:', err)
  }

  return {
    requiresReview: riskScore > 20 || flags.length > 0,
    flags,
    riskScore: Math.min(riskScore, 100),
    autoReject,
  }
}
