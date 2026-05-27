'use server'

import { revalidatePath } from 'next/cache'
import { createClient } from '@/lib/supabase/server'

interface SubmitReviewData {
  targetId: string
  rating: number
  comment: string
  listingId?: string
}

export async function submitReview(
  data: SubmitReviewData
): Promise<{ success: boolean; error?: string }> {
  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()

  if (!user) return { success: false, error: 'Unauthorized' }

  if (user.id === data.targetId) {
    return { success: false, error: 'Cannot review yourself' }
  }

  // Check for duplicate
  const { data: existing } = await (supabase as any)
    .from('reviews')
    .select('id')
    .eq('reviewer_id', user.id)
    .eq('target_id', data.targetId)
    .eq('target_type', 'seller')
    .maybeSingle()

  if (existing) {
    return { success: false, error: 'You have already reviewed this seller' }
  }

  const { error } = await (supabase as any).from('reviews').insert({
    reviewer_id: user.id,
    target_id: data.targetId,
    target_type: 'seller',
    rating: data.rating,
    comment: data.comment,
    listing_id: data.listingId ?? null,
    is_verified_transaction: false,
  })

  if (error) return { success: false, error: error.message }

  revalidatePath(`/seller/${data.targetId}`)
  return { success: true }
}
