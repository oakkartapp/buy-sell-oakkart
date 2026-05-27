'use server'

import { revalidatePath } from 'next/cache'
import { createClient } from '@/lib/supabase/server'
import { generateSlug } from '@/lib/utils/generateSlug'

type ActivateResult = { success: boolean; error?: string }

async function getAuthUser() {
  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()
  return { supabase, user }
}

export async function activateSellerProfile(
  userId: string,
  name: string,
  city: string
): Promise<ActivateResult> {
  const { supabase, user } = await getAuthUser()
  if (!user || user.id !== userId) return { success: false, error: 'Unauthorized' }

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const { error } = await (supabase as any)
    .from('seller_profiles')
    .upsert(
      {
        user_id: userId,
        display_name: name,
        subscription_tier: 'free',
        member_since: new Date().toISOString(),
      },
      { onConflict: 'user_id', ignoreDuplicates: true }
    )

  if (error) return { success: false, error: error.message }

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  await (supabase as any)
    .from('users')
    .update({ has_seller_profile: true })
    .eq('id', userId)

  revalidatePath('/dashboard')
  return { success: true }
}

export async function activateProviderProfile(
  userId: string,
  name: string,
  city: string
): Promise<ActivateResult> {
  const { supabase, user } = await getAuthUser()
  if (!user || user.id !== userId) return { success: false, error: 'Unauthorized' }

  // Deterministic slug — userId prefix ensures uniqueness and survives retries
  const slug = generateSlug(name) + '-' + userId.slice(0, 8)

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const { error } = await (supabase as any)
    .from('service_providers')
    .upsert(
      {
        user_id: userId,
        slug,
        business_name: name,
        city,
        service_category: '',
        subscription_tier: 'free',
      },
      { onConflict: 'user_id', ignoreDuplicates: true }
    )

  if (error) return { success: false, error: error.message }

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  await (supabase as any)
    .from('users')
    .update({ has_provider_profile: true })
    .eq('id', userId)

  revalidatePath('/dashboard')
  return { success: true }
}

export async function activateBusinessProfile(
  userId: string,
  name: string,
  city: string
): Promise<ActivateResult> {
  const { supabase, user } = await getAuthUser()
  if (!user || user.id !== userId) return { success: false, error: 'Unauthorized' }

  const slug = generateSlug(name) + '-' + userId.slice(0, 8)

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const { error } = await (supabase as any)
    .from('business_profiles')
    .upsert(
      {
        user_id: userId,
        slug,
        business_name: name,
        city,
        subscription_tier: 'free',
        is_verified: false,
        is_featured: false,
        is_export_ready: false,
        areas_served: [],
        certifications: [],
        gst_verification_status: 'not_provided',
        views_count: 0,
        review_count: 0,
        supply_scope: 'pan_india',
      },
      { onConflict: 'user_id', ignoreDuplicates: true }
    )

  if (error) return { success: false, error: error.message }

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  await (supabase as any)
    .from('users')
    .update({ has_business_profile: true })
    .eq('id', userId)

  revalidatePath('/dashboard')
  return { success: true }
}
