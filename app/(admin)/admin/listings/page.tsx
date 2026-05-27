import { redirect } from 'next/navigation'
import Link from 'next/link'
import Image from 'next/image'
import { createClient } from '@/lib/supabase/server'
import { formatPrice } from '@/lib/utils/formatPrice'
import { timeAgo } from '@/lib/utils/formatDate'
import { ImageIcon, ExternalLink, AlertTriangle } from 'lucide-react'
import AdminListingActions from './AdminListingActions'

export const dynamic = 'force-dynamic'

interface AdminListing {
  id: string
  title: string
  slug: string
  photos: string[] | null
  price: number | null
  is_free: boolean
  category: string
  city: string
  status: string
  created_at: string
  updated_at: string | null
  published_at: string | null
  requires_review: boolean | null
  seller_id: string
  seller_profiles: {
    display_name: string | null
    is_verified: boolean | null
  } | null
}

function ListingRow({ listing, showActions }: { listing: AdminListing; showActions: boolean }) {
  const thumb = listing.photos?.[0]
  const sellerName = listing.seller_profiles?.display_name ?? 'Unknown Seller'

  return (
    <div className="flex items-center gap-4 px-5 py-4 hover:bg-gray-50 transition-colors border-b border-gray-100 last:border-0">
      {/* Thumbnail */}
      <div className="w-12 h-12 rounded-xl bg-gray-100 overflow-hidden shrink-0">
        {thumb ? (
          <Image src={thumb} alt={listing.title} width={48} height={48} className="object-cover w-full h-full" />
        ) : (
          <div className="w-full h-full flex items-center justify-center">
            <ImageIcon className="w-5 h-5 text-gray-400" />
          </div>
        )}
      </div>

      {/* Info */}
      <div className="flex-1 min-w-0">
        <div className="flex items-center gap-2 flex-wrap">
          <p className="font-medium text-sm text-gray-900 truncate">{listing.title}</p>
          {listing.requires_review && (
            <span className="inline-flex items-center gap-1 text-xs bg-red-100 text-red-700 px-2 py-0.5 rounded-full font-medium shrink-0">
              <AlertTriangle className="w-3 h-3" />
              Flagged
            </span>
          )}
        </div>
        <p className="text-xs text-gray-500 mt-0.5">
          {sellerName} · {listing.category} · {listing.city} · {timeAgo(listing.created_at)}
        </p>
      </div>

      {/* Price */}
      <span className="font-mono font-bold text-sm text-gray-900 shrink-0 hidden sm:block">
        {listing.is_free ? 'FREE' : formatPrice(listing.price ?? 0)}
      </span>

      {/* Preview link */}
      <Link
        href={`/listing/${listing.slug}`}
        target="_blank"
        className="p-2 rounded-lg hover:bg-gray-100 text-gray-400 hover:text-gray-700 transition-colors shrink-0"
        title="Preview listing"
      >
        <ExternalLink className="w-4 h-4" />
      </Link>

      {/* Actions */}
      {showActions && (
        <AdminListingActions
          listingId={listing.id}
          sellerId={listing.seller_id}
          sellerName={sellerName}
        />
      )}
    </div>
  )
}

export default async function AdminListingsPage() {
  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()

  if (!user) redirect('/login')

  // Verify admin
  const { data: userData } = await (supabase as any)
    .from('users')
    .select('user_type')
    .eq('id', user.id)
    .single()

  if (userData?.user_type !== 'admin') redirect('/dashboard')

  // Fetch all three queues in parallel
  const [pendingRes, flaggedRes, approvedRes] = await Promise.all([
    (supabase as any)
      .from('listings')
      .select(`
        id, title, slug, photos, price, is_free, category, city, status,
        created_at, updated_at, published_at, requires_review, seller_id,
        seller_profiles ( display_name, is_verified )
      `)
      .eq('status', 'pending')
      .order('created_at', { ascending: true })
      .limit(50),

    (supabase as any)
      .from('listings')
      .select(`
        id, title, slug, photos, price, is_free, category, city, status,
        created_at, updated_at, published_at, requires_review, seller_id,
        seller_profiles ( display_name, is_verified )
      `)
      .eq('requires_review', true)
      .not('status', 'in', '("rejected","sold")')
      .order('created_at', { ascending: true })
      .limit(50),

    (supabase as any)
      .from('listings')
      .select(`
        id, title, slug, photos, price, is_free, category, city, status,
        created_at, updated_at, published_at, requires_review, seller_id,
        seller_profiles ( display_name, is_verified )
      `)
      .eq('status', 'active')
      .order('updated_at', { ascending: false })
      .limit(10),
  ])

  const pending: AdminListing[] = pendingRes.data ?? []
  const flagged: AdminListing[] = (flaggedRes.data ?? []).filter(
    (l: AdminListing) => l.status !== 'pending' // avoid double-showing
  )
  const approved: AdminListing[] = approvedRes.data ?? []

  return (
    <div>
      {/* Header */}
      <div className="mb-8">
        <h1 className="font-display font-bold text-2xl text-gray-900">Listing Approvals</h1>
        <p className="text-sm text-gray-500 mt-1">
          Review and approve seller listings before they go live.
        </p>
      </div>

      {/* Pending queue */}
      <section className="mb-8">
        <div className="flex items-center gap-3 mb-4">
          <div className="w-1 h-6 bg-amber-500 rounded-full" />
          <h2 className="font-display font-bold text-lg text-gray-900">
            Pending Review
            {pending.length > 0 && (
              <span className="ml-2 text-sm font-normal bg-amber-100 text-amber-800 px-2.5 py-0.5 rounded-full">
                {pending.length}
              </span>
            )}
          </h2>
        </div>

        {pending.length === 0 ? (
          <div className="bg-white rounded-2xl border border-gray-200 py-12 text-center">
            <p className="text-gray-400 text-sm">No listings pending review</p>
          </div>
        ) : (
          <div className="bg-white rounded-2xl border border-gray-200 overflow-hidden">
            {pending.map((listing) => (
              <ListingRow key={listing.id} listing={listing} showActions />
            ))}
          </div>
        )}
      </section>

      {/* Flagged queue */}
      <section className="mb-8">
        <div className="flex items-center gap-3 mb-4">
          <div className="w-1 h-6 bg-red-500 rounded-full" />
          <h2 className="font-display font-bold text-lg text-gray-900">
            Flagged for Review
            {flagged.length > 0 && (
              <span className="ml-2 text-sm font-normal bg-red-100 text-red-700 px-2.5 py-0.5 rounded-full">
                {flagged.length}
              </span>
            )}
          </h2>
        </div>

        {flagged.length === 0 ? (
          <div className="bg-white rounded-2xl border border-gray-200 py-12 text-center">
            <p className="text-gray-400 text-sm">No flagged listings</p>
          </div>
        ) : (
          <div className="bg-white rounded-2xl border border-gray-200 overflow-hidden">
            {flagged.map((listing) => (
              <ListingRow key={listing.id} listing={listing} showActions />
            ))}
          </div>
        )}
      </section>

      {/* Recently approved */}
      <section>
        <div className="flex items-center gap-3 mb-4">
          <div className="w-1 h-6 bg-green-500 rounded-full" />
          <h2 className="font-display font-bold text-lg text-gray-900">Recently Approved</h2>
        </div>

        {approved.length === 0 ? (
          <div className="bg-white rounded-2xl border border-gray-200 py-12 text-center">
            <p className="text-gray-400 text-sm">No approved listings yet</p>
          </div>
        ) : (
          <div className="bg-white rounded-2xl border border-gray-200 overflow-hidden">
            {approved.map((listing) => (
              <ListingRow key={listing.id} listing={listing} showActions={false} />
            ))}
          </div>
        )}
      </section>
    </div>
  )
}
