'use server'

import { createClient } from '@/lib/supabase/server'

export interface PostRequirementInput {
  requirement_title: string
  requirement_description?: string
  category: string
  city: string
  budget_min?: number
  budget_max?: number
  buyer_whatsapp: string
}

export async function postRequirement(input: PostRequirementInput): Promise<void> {
  const title = input.requirement_title.trim()
  if (!title || title.length > 500) throw new Error('Invalid requirement title.')

  const phone = input.buyer_whatsapp.trim()
  if (!/^\d{10}$/.test(phone)) throw new Error('Invalid WhatsApp number.')

  if (
    input.budget_min !== undefined &&
    input.budget_max !== undefined &&
    input.budget_min > input.budget_max
  ) {
    throw new Error('budget_min cannot exceed budget_max.')
  }

  const description = input.requirement_description?.trim() || null
  if (description && description.length > 2000) throw new Error('Description too long.')

  const supabase = await createClient()

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const { error } = await (supabase as any).from('leads').insert({
    requirement_title: title,
    requirement_description: description,
    category: input.category,
    city: input.city,
    budget_min: input.budget_min ?? null,
    budget_max: input.budget_max ?? null,
    buyer_whatsapp: phone,
    status: 'open',
    matched_providers: [],
    lead_type: 'market',
  })

  if (error) throw new Error(error.message)
}
