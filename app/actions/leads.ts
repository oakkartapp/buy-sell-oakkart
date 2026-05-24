'use server'

import { revalidatePath } from 'next/cache'
import { createClient } from '@/lib/supabase/server'

export async function archiveLead(leadId: string): Promise<void> {
  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()
  if (!user) throw new Error('Unauthorized')

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const { error } = await (supabase as any)
    .from('leads')
    .update({ status: 'closed' })
    .eq('id', leadId)
    .contains('matched_providers', [user.id])

  if (error) throw new Error(error.message)
  revalidatePath('/dashboard/leads')
}
