'use server'

import { createClient } from '@/lib/supabase/server'
import { revalidateTag } from 'next/cache'
import { DEFAULT_MODULES } from '@/lib/settings/getModuleSettings'
import type { ModuleSettings } from '@/lib/settings/getModuleSettings'

export async function toggleModule(
  moduleKey: keyof ModuleSettings,
  enabled: boolean
): Promise<{ success: boolean; error?: string }> {
  // Market can never be disabled — enforce server-side regardless of UI
  if (moduleKey === 'market') {
    return { success: false, error: 'Market module cannot be disabled' }
  }

  const supabase = await createClient()

  const {
    data: { user },
  } = await supabase.auth.getUser()
  if (!user) return { success: false, error: 'Unauthorized' }

  const { data: profile } = await (supabase as any)
    .from('users')
    .select('user_type')
    .eq('id', user.id)
    .single()

  if ((profile as { user_type: string } | null)?.user_type !== 'admin') {
    return { success: false, error: 'Forbidden' }
  }

  const { data: current } = await (supabase as any)
    .from('site_settings')
    .select('value')
    .eq('key', 'modules')
    .single()

  const updated: ModuleSettings = {
    ...DEFAULT_MODULES,
    ...(current?.value ?? {}),
    [moduleKey]: enabled,
  }

  const { error } = await (supabase as any)
    .from('site_settings')
    .update({ value: updated, updated_at: new Date().toISOString(), updated_by: user.id })
    .eq('key', 'modules')

  if (error) return { success: false, error: error.message }

  // Bust the 60 s server cache immediately
  revalidateTag('module-settings')

  return { success: true }
}
