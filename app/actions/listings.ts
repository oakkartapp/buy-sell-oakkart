'use server'

import { revalidatePath } from 'next/cache'
import { createClient } from '@/lib/supabase/server'

export async function markAsSold(listingId: string): Promise<void> {
  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()
  if (!user) throw new Error('Unauthorized')

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const { error } = await (supabase as any)
    .from('listings')
    .update({ status: 'sold' })
    .eq('id', listingId)
    .eq('seller_id', user.id)

  if (error) throw new Error(error.message)
  revalidatePath('/dashboard/listings')
  revalidatePath('/dashboard')
}

export async function archiveListing(listingId: string): Promise<void> {
  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()
  if (!user) throw new Error('Unauthorized')

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const { error } = await (supabase as any)
    .from('listings')
    .update({ status: 'expired' })
    .eq('id', listingId)
    .eq('seller_id', user.id)

  if (error) throw new Error(error.message)
  revalidatePath('/dashboard/listings')
  revalidatePath('/dashboard')
}

export async function renewListing(listingId: string): Promise<void> {
  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()
  if (!user) throw new Error('Unauthorized')

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const { error } = await (supabase as any)
    .from('listings')
    .update({
      status: 'pending',
      published_at: new Date().toISOString(),
    })
    .eq('id', listingId)
    .eq('seller_id', user.id)

  if (error) throw new Error(error.message)
  revalidatePath('/dashboard/listings')
  revalidatePath('/dashboard')
}
