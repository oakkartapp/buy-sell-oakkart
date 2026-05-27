'use server'

import { createClient } from '@/lib/supabase/server'
import { headers } from 'next/headers'

export async function captureUserSession(userId: string, action: string): Promise<void> {
  // Fire and forget — never await this in user-facing code paths
  try {
    const supabase = await createClient()
    const headersList = await headers()

    const forwarded = headersList.get('x-forwarded-for')
    const ip = forwarded
      ? (forwarded.split(',').at(0)?.trim() ?? null)
      : headersList.get('x-real-ip') || null

    const userAgent = headersList.get('user-agent') || ''
    const isMobile = /Mobile|Android|iPhone/i.test(userAgent)
    const deviceType = isMobile ? 'mobile' : 'desktop'

    await (supabase as any)
      .from('user_sessions')
      .insert({
        user_id: userId,
        ip_address: ip,
        user_agent: userAgent,
        device_type: deviceType,
        action,
      })

    await (supabase as any)
      .from('users')
      .update({ last_active_at: new Date().toISOString() })
      .eq('id', userId)
  } catch {
    // Silent — never surface session errors to the user
  }
}
