import { createClient } from '@/lib/supabase/server'
import { unstable_cache } from 'next/cache'

export interface ModuleSettings {
  market: boolean
  services: boolean
  business: boolean
}

export const DEFAULT_MODULES: ModuleSettings = {
  market: true,
  services: true,
  business: false,
}

// Cached for 60 s server-side. Busted immediately by revalidateTag('module-settings').
export const getModuleSettings = unstable_cache(
  async (): Promise<ModuleSettings> => {
    try {
      const supabase = await createClient()
      const { data } = await (supabase as any)
        .from('site_settings')
        .select('value')
        .eq('key', 'modules')
        .single()

      // Merge with defaults so partial DB values never produce an incomplete object
      return { ...DEFAULT_MODULES, ...(data?.value ?? {}) }
    } catch {
      // Fail open — never block the site over a settings fetch
      return DEFAULT_MODULES
    }
  },
  ['module-settings'],
  { revalidate: 60, tags: ['module-settings'] }
)
