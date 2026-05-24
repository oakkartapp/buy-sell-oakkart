import { redirect } from 'next/navigation'
import Link from 'next/link'
import { createClient } from '@/lib/supabase/server'
import WishlistClient from './WishlistClient'

export const dynamic = 'force-dynamic'

export default async function WishlistPage() {
  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()

  if (!user) redirect('/login?redirect=/dashboard/wishlist')

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const { data } = await (supabase as any)
    .from('saved_listings')
    .select(
      `id, created_at, listings (id, title, slug, photos, price, is_free, city, area, status, category, is_negotiable, is_featured, views_count, published_at, created_at, condition, seller_profiles (display_name, is_verified, rating))`
    )
    .eq('user_id', user.id)
    .order('created_at', { ascending: false })

  const saved = (data ?? []) as Array<{
    id: string
    created_at: string
    listings: {
      id: string
      title: string
      slug: string
      photos: string[]
      price: number | null
      is_free: boolean
      city: string
      area: string | null
      status: string
      category: string
      is_negotiable: boolean
      is_featured: boolean
      views_count: number
      published_at: string | null
      created_at: string
      condition: 'new' | 'like_new' | 'good' | 'fair' | null
      seller_profiles: {
        display_name: string | null
        is_verified?: boolean
        rating: number | null
        subscription_tier?: 'free' | 'basic' | 'pro'
      } | null
    } | null
  }>

  if (saved.length === 0) {
    return (
      <div>
        <h1 className="font-display font-bold text-2xl text-gray-900 mb-6">Saved Listings</h1>
        <div className="text-center py-16 bg-white rounded-2xl border border-gray-200">
          <p className="text-2xl mb-3">♡</p>
          <p className="font-semibold text-gray-700 mb-1">No saved listings yet</p>
          <p className="text-sm text-gray-500 mb-4">Browse listings and tap ♡ to save them</p>
          <Link
            href="/market"
            className="inline-block bg-primary text-white font-semibold text-sm px-6 py-2.5 rounded-xl"
          >
            Browse Listings →
          </Link>
        </div>
      </div>
    )
  }

  return (
    <div>
      <h1 className="font-display font-bold text-2xl text-gray-900 mb-6">
        Saved Listings
        <span className="text-sm font-normal text-gray-500 ml-2">({saved.length})</span>
      </h1>

      <WishlistClient saved={saved} userId={user.id} />
    </div>
  )
}
