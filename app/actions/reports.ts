'use server'

import { createClient } from '@/lib/supabase/server'

export async function submitReport(
  listingId: string,
  reason: string,
  description: string | null
): Promise<{ success: boolean; error?: string }> {
  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const { error: reportError } = await (supabase as any).from('reports').insert({
    listing_id: listingId,
    reporter_id: user?.id ?? null,
    reason,
    description: description || null,
    evidence_text: description || null,
    status: 'pending',
  })

  if (reportError) return { success: false, error: reportError.message }

  // Read current complaint count + seller id
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const { data: listingRow } = await (supabase as any)
    .from('listings')
    .select('complaint_count, seller_id')
    .eq('id', listingId)
    .single()

  const newCount =
    ((listingRow as { complaint_count: number | null } | null)?.complaint_count ?? 0) + 1
  const sellerId = (listingRow as { seller_id: string } | null)?.seller_id

  // Auto-hide listing at 3 complaints
  if (newCount >= 3) {
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    await (supabase as any)
      .from('listings')
      .update({ status: 'pending', complaint_count: newCount })
      .eq('id', listingId)
  } else {
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    await (supabase as any)
      .from('listings')
      .update({ complaint_count: newCount })
      .eq('id', listingId)
  }

  if (sellerId) {
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    await (supabase as any).rpc('increment_seller_reports', { p_user_id: sellerId })
  }

  return { success: true }
}
