# Oakkart — Reusable Server & Data Patterns
Reference these before writing any server action,
query, or async operation.

---

## Server Action Pattern
Every server action follows this exact structure.
No exceptions.

'use server'
import { createClient } from '@/lib/supabase/server'
import { revalidatePath } from 'next/cache'

export async function actionName(
  param: string
): Promise<{ success: boolean; error?: string }> {
  
  // 1. Auth check — always first
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return { success: false, error: 'Unauthorized' }

  // 2. Ownership check — always verify ownership
  const { data: record } = await (supabase as any)
    .from('table_name')
    .select('owner_id')
    .eq('id', param)
    .single()
  
  if (record?.owner_id !== user.id) {
    return { success: false, error: 'Forbidden' }
  }

  // 3. Mutation
  const { error } = await (supabase as any)
    .from('table_name')
    .update({ field: value })
    .eq('id', param)
    .eq('owner_id', user.id)  // double security
  
  if (error) return { success: false, error: error.message }

  // 4. Revalidate affected routes
  revalidatePath('/dashboard/listings')
  
  return { success: true }
}

Calling from client:
const result = await actionName(id)
if (!result.success) {
  toast.error(result.error || 'Something went wrong')
  return
}
toast.success('Done!')

---

## Parallel Data Fetch Pattern
Use when a page needs data from multiple tables.
Always Promise.all — never sequential awaits.

const [
  listingsResult,
  leadsResult, 
  profileResult,
] = await Promise.all([
  (supabase as any)
    .from('listings')
    .select('...')
    .eq('seller_id', userId)
    .limit(10),
    
  (supabase as any)
    .from('leads')
    .select('...')
    .contains('matched_providers', [userId])
    .limit(5),
    
  (supabase as any)
    .from('seller_profiles')
    .select('*')
    .eq('user_id', userId)
    .maybeSingle(),
])

const listings = listingsResult.data ?? []
const leads = leadsResult.data ?? []
const profile = profileResult.data

---

## Fire-and-Forget Pattern
Use for: session capture, click tracking, 
         analytics, non-critical updates.
NEVER await these in user-facing code.

// Correct — no await, no blocking
void captureUserSession(userId, 'action')
void supabase.rpc('increment_views', { listing_id })

// Also correct for non-critical DB updates
;(supabase as any)
  .from('table')
  .update({ count: count + 1 })
  .eq('id', id)
  // No await — fire and forget

---

## Pagination Pattern
PAGE_SIZE = 24 for listings, 20 for others.
Always use .range() not .limit() for paginated queries.

const PAGE_SIZE = 24
const page = parseInt(searchParams.page || '1')
const offset = (page - 1) * PAGE_SIZE

const { data, count } = await (supabase as any)
  .from('listings')
  .select('...', { count: 'exact' })
  .range(offset, offset + PAGE_SIZE - 1)

const totalPages = Math.ceil((count || 0) / PAGE_SIZE)
const hasMore = offset + PAGE_SIZE < (count || 0)

---

## Filter Query Builder Pattern
Build queries dynamically from URL params.
Always start with base query, then chain filters.

let query = (supabase as any)
  .from('listings')
  .select('...')
  .eq('status', 'active')

// Apply only if param exists
if (city) query = query.eq('city', city)
if (category) query = query.eq('category', category)
if (minPrice) query = query.gte('price', minPrice)
if (maxPrice) query = query.lte('price', maxPrice)
if (condition) query = query.eq('condition', condition)

// Sort
const sortMap = {
  newest: { col: 'published_at', asc: false },
  price_low: { col: 'price', asc: true },
  price_high: { col: 'price', asc: false },
  most_viewed: { col: 'views_count', asc: false },
}
const sort = sortMap[sortBy] ?? sortMap.newest
query = query.order(sort.col, { ascending: sort.asc })

const { data, count } = await query
  .range(offset, offset + PAGE_SIZE - 1)

---

## Supabase Storage Upload Pattern
Used in: post listing photos, profile pictures,
         business logos, product images.

const uploadPhoto = async (
  file: File,
  userId: string,
  bucket: string = 'listing-images'
): Promise<string> => {
  const supabase = createClient()
  
  // Compress before upload
  const compressed = await compressImage(file)
  
  // Unique filename
  const ext = file.name.split('.').pop() || 'jpg'
  const filename = 
    `${userId}/${Date.now()}-${
      Math.random().toString(36).slice(2)
    }.${ext}`
  
  const { data, error } = await supabase.storage
    .from(bucket)
    .upload(filename, compressed, {
      cacheControl: '3600',
      upsert: false,
    })
  
  if (error) throw error
  
  const { data: { publicUrl } } = supabase.storage
    .from(bucket)
    .getPublicUrl(data.path)
  
  return publicUrl
}

---

## Auth Check in Server Components
Always use getUser() not getSession().
getSession() is insecure for server-side checks.

import { createClient } from '@/lib/supabase/server'
import { redirect } from 'next/navigation'

const supabase = await createClient()
const { data: { user } } = await supabase.auth.getUser()

if (!user) {
  redirect('/login?redirect=' + pathname)
}

---

## (supabase as any) Pattern
All Supabase queries use this cast.
Documented reason: circular type reference in 
database.ts prevents typed queries.
This is intentional. Do not attempt to fix it.
All type safety is via lib/types/index.ts interfaces.

const { data, error } = await (supabase as any)
  .from('table_name')
  .select('...')
