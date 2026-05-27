'use server'

import { revalidatePath } from 'next/cache'
import { createClient } from '@/lib/supabase/server'

async function verifyAdmin() {
  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()
  if (!user) throw new Error('Unauthorized')

  const { data: record } = await (supabase as any)
    .from('users')
    .select('user_type')
    .eq('id', user.id)
    .single()

  if (record?.user_type !== 'admin') throw new Error('Forbidden')

  return { supabase, userId: user.id }
}

export async function approveListing(
  listingId: string
): Promise<{ success: boolean; error?: string }> {
  try {
    const { supabase } = await verifyAdmin()

    const { error } = await (supabase as any)
      .from('listings')
      .update({ status: 'active', published_at: new Date().toISOString(), requires_review: false })
      .eq('id', listingId)

    if (error) return { success: false, error: error.message }

    revalidatePath('/admin/listings')
    revalidatePath('/market')
    return { success: true }
  } catch (e) {
    return { success: false, error: e instanceof Error ? e.message : 'Unknown error' }
  }
}

export type RejectReason =
  | 'spam_duplicate'
  | 'wrong_category'
  | 'inappropriate'
  | 'incomplete'
  | 'other'

export async function rejectListing(
  listingId: string,
  reason: RejectReason
): Promise<{ success: boolean; error?: string }> {
  try {
    const { supabase } = await verifyAdmin()

    const { error } = await (supabase as any)
      .from('listings')
      .update({ status: 'rejected', metadata: { reject_reason: reason } })
      .eq('id', listingId)

    if (error) return { success: false, error: error.message }

    revalidatePath('/admin/listings')
    return { success: true }
  } catch (e) {
    return { success: false, error: e instanceof Error ? e.message : 'Unknown error' }
  }
}

export async function banSeller(
  sellerId: string,
  reason: string
): Promise<{ success: boolean; error?: string }> {
  try {
    const { supabase } = await verifyAdmin()

    const { error } = await (supabase as any)
      .from('users')
      .update({ is_banned: true, ban_reason: reason })
      .eq('id', sellerId)

    if (error) return { success: false, error: error.message }

    // Deactivate all their listings
    await (supabase as any)
      .from('listings')
      .update({ status: 'rejected' })
      .eq('seller_id', sellerId)
      .in('status', ['active', 'pending'])

    revalidatePath('/admin/listings')
    revalidatePath('/admin/trust')
    revalidatePath('/admin/users')
    revalidatePath('/admin')
    return { success: true }
  } catch (e) {
    return { success: false, error: e instanceof Error ? e.message : 'Unknown error' }
  }
}

export async function resolveReport(
  reportId: string
): Promise<{ success: boolean; error?: string }> {
  try {
    const { supabase } = await verifyAdmin()

    const { error } = await (supabase as any)
      .from('reports')
      .update({ status: 'resolved' })
      .eq('id', reportId)

    if (error) return { success: false, error: error.message }

    revalidatePath('/admin/reports')
    revalidatePath('/admin')
    return { success: true }
  } catch (e) {
    return { success: false, error: e instanceof Error ? e.message : 'Unknown error' }
  }
}

export async function dismissReport(
  reportId: string
): Promise<{ success: boolean; error?: string }> {
  try {
    const { supabase } = await verifyAdmin()

    const { error } = await (supabase as any)
      .from('reports')
      .update({ status: 'dismissed' })
      .eq('id', reportId)

    if (error) return { success: false, error: error.message }

    revalidatePath('/admin/reports')
    revalidatePath('/admin')
    return { success: true }
  } catch (e) {
    return { success: false, error: e instanceof Error ? e.message : 'Unknown error' }
  }
}
