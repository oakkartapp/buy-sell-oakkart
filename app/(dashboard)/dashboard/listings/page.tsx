import { redirect } from 'next/navigation'
import Link from 'next/link'
import { Plus, Clock } from 'lucide-react'
import { createClient } from '@/lib/supabase/server'
import ListingsFilterTabs, { type FullListingData } from '@/components/dashboard/ListingsFilterTabs'
import RenewAllButton from './RenewAllButton'

export const dynamic = 'force-dynamic'

export default async function MyListingsPage() {
  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()

  if (!user) redirect('/login?redirect=/dashboard/listings')

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const { data } = await (supabase as any)
    .from('listings')
    .select(
      'id, title, slug, photos, price, is_free, category, city, area, status, views_count, published_at, created_at, featured_until'
    )
    .eq('seller_id', user.id)
    .order('created_at', { ascending: false })

  const allListings = (data ?? []) as FullListingData[]

  const now = new Date()
  const threeDaysFromNow = new Date(now.getTime() + 3 * 24 * 60 * 60 * 1000)
  const expiringListings = allListings.filter((l) => {
    if (l.status !== 'active' || !l.featured_until) return false
    const exp = new Date(l.featured_until)
    return exp > now && exp <= threeDaysFromNow
  })

  return (
    <div>
      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="font-display font-bold text-2xl text-gray-900">My Listings</h1>
          <p className="text-sm text-gray-500 mt-1">{allListings.length} total listings</p>
        </div>
        <Link
          href="/post"
          className="bg-primary hover:bg-primary/90 text-white font-semibold text-sm px-4 py-2.5 rounded-xl flex items-center gap-2 transition-colors"
        >
          <Plus className="w-4 h-4" />
          New Listing
        </Link>
      </div>

      {/* Expiry warning */}
      {expiringListings.length > 0 && (
        <div className="bg-amber-50 border border-amber-200 rounded-xl p-4 mb-5 flex items-center justify-between gap-4">
          <div className="flex items-center gap-2">
            <Clock className="w-4 h-4 text-amber-600 shrink-0" />
            <p className="text-sm text-amber-800 font-medium">
              {expiringListings.length} listing{expiringListings.length > 1 ? 's' : ''} expiring in
              3 days
            </p>
          </div>
          <RenewAllButton listingIds={expiringListings.map((l) => l.id)} />
        </div>
      )}

      {/* Filter tabs + listing table */}
      <ListingsFilterTabs listings={allListings} />
    </div>
  )
}
