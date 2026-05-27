'use server'

import { revalidatePath } from 'next/cache'
import { createClient } from '@/lib/supabase/server'

type ActionResult = { success: boolean; error?: string }

async function getProviderIdForUser(
  supabase: Awaited<ReturnType<typeof createClient>>,
  userId: string
): Promise<string | null> {
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const { data } = await (supabase as any)
    .from('service_providers')
    .select('id')
    .eq('user_id', userId)
    .maybeSingle()
  return (data as { id: string } | null)?.id ?? null
}

export interface ProviderProfileUpdate {
  business_name?: string
  service_category?: string
  services_offered?: string[]
  city?: string
  areas_served?: string[]
  about?: string
  price_range_min?: number
  price_range_max?: number
  response_time?: string
  availability_text?: string
  warranty_text?: string
  is_instant?: boolean
  business_hours?: Record<string, unknown>
  whatsapp?: string
  phone?: string
}

export async function updateProviderProfile(
  data: ProviderProfileUpdate
): Promise<ActionResult> {
  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()
  if (!user) return { success: false, error: 'Unauthorized' }

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const { error } = await (supabase as any)
    .from('service_providers')
    .update(data)
    .eq('user_id', user.id)

  if (error) return { success: false, error: error.message }

  revalidatePath('/dashboard')
  revalidatePath('/dashboard/provider/profile')
  revalidatePath('/services')
  if (data.service_category) revalidatePath(`/services/${data.service_category}`)
  return { success: true }
}

export interface PackageCreate {
  name: string
  service_type?: string
  tier?: string
  price: number
  original_price?: number
  duration_mins?: number
  unit?: string
  description?: string
  what_is_included?: string[]
  is_most_booked?: boolean
  display_order?: number
}

export async function createPackage(data: PackageCreate): Promise<ActionResult> {
  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()
  if (!user) return { success: false, error: 'Unauthorized' }

  const providerId = await getProviderIdForUser(supabase, user.id)
  if (!providerId) return { success: false, error: 'No provider profile found' }

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const { error } = await (supabase as any)
    .from('service_packages')
    .insert({ ...data, provider_id: providerId, is_available: true })

  if (error) return { success: false, error: error.message }

  revalidatePath('/dashboard/provider/packages')
  return { success: true }
}

export interface PackageUpdate extends Partial<PackageCreate> {
  packageId: string
}

export async function updatePackage({
  packageId,
  ...data
}: PackageUpdate): Promise<ActionResult> {
  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()
  if (!user) return { success: false, error: 'Unauthorized' }

  const providerId = await getProviderIdForUser(supabase, user.id)
  if (!providerId) return { success: false, error: 'No provider profile found' }

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const { error } = await (supabase as any)
    .from('service_packages')
    .update(data)
    .eq('id', packageId)
    .eq('provider_id', providerId) // ownership check

  if (error) return { success: false, error: error.message }

  revalidatePath('/dashboard/provider/packages')
  return { success: true }
}

export async function deletePackage(packageId: string): Promise<ActionResult> {
  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()
  if (!user) return { success: false, error: 'Unauthorized' }

  const providerId = await getProviderIdForUser(supabase, user.id)
  if (!providerId) return { success: false, error: 'No provider profile found' }

  // Soft delete — set is_available = false, ownership verified via provider_id
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const { error } = await (supabase as any)
    .from('service_packages')
    .update({ is_available: false })
    .eq('id', packageId)
    .eq('provider_id', providerId) // ownership check

  if (error) return { success: false, error: error.message }

  revalidatePath('/dashboard/provider/packages')
  return { success: true }
}
