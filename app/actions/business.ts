'use server'

import { revalidatePath } from 'next/cache'
import { createClient } from '@/lib/supabase/server'

export interface BusinessSetupData {
  business_name: string
  business_type: string
  category: string
  subcategory: string
  tagline: string
  description: string
  whatsapp: string
  phone: string
  website: string
  city: string
  areas_served: string[]
  address: string
  established_year: number | null
  gst_number: string
  is_export_ready: boolean
}

export async function saveBusinessSetup(data: BusinessSetupData): Promise<void> {
  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()
  if (!user) throw new Error('Unauthorized')

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const { error } = await (supabase as any)
    .from('business_profiles')
    .update({
      business_name: data.business_name || undefined,
      business_type: data.business_type || null,
      tagline: data.tagline || null,
      description: data.description || null,
      category: data.category || null,
      subcategory: data.subcategory || null,
      city: data.city || null,
      areas_served: data.areas_served,
      address: data.address || null,
      phone: data.phone || null,
      whatsapp: data.whatsapp || null,
      website: data.website || null,
      established_year: data.established_year,
      gst_number: data.gst_number || null,
      gst_verification_status: data.gst_number ? 'pending' : 'not_provided',
      is_export_ready: data.is_export_ready,
    })
    .eq('user_id', user.id)

  if (error) throw new Error(error.message)
  revalidatePath('/dashboard')
  revalidatePath('/business')
}
