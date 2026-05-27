import { redirect } from 'next/navigation'
import Link from 'next/link'
import Image from 'next/image'
import { createClient } from '@/lib/supabase/server'
import { timeAgo } from '@/lib/utils/formatDate'
import { Flag, ExternalLink, ImageIcon } from 'lucide-react'
import ReportActions from './ReportActions'

export const dynamic = 'force-dynamic'

interface ReportRow {
  id: string
  reporter_id: string | null
  reason: string
  description: string | null
  created_at: string
  listings: {
    id: string
    title: string
    slug: string
    photos: string[] | null
    seller_id: string
    seller_profiles: { display_name: string | null } | null
  } | null
  reporter: { name: string | null; phone: string | null } | null
}

const REASON_LABELS: Record<string, string> = {
  spam: 'Spam',
  scam: 'Scam / Fraud',
  inappropriate: 'Inappropriate',
  wrong_category: 'Wrong Category',
  fake: 'Fake Listing',
  other: 'Other',
}

export default async function AdminReportsPage() {
  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()
  if (!user) redirect('/login')

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const s = supabase as any

  const { data: userData } = await s
    .from('users')
    .select('user_type')
    .eq('id', user.id)
    .single()
  if (userData?.user_type !== 'admin') redirect('/dashboard')

  const [pendingRes, resolvedRes] = await Promise.all([
    s.from('reports')
      .select(`
        id, reporter_id, reason, description, created_at,
        listings ( id, title, slug, photos, seller_id, seller_profiles ( display_name ) )
      `)
      .neq('reason', 'community_verification_request')
      .eq('status', 'pending')
      .order('created_at', { ascending: true })
      .limit(50),
    s.from('reports')
      .select(`
        id, reporter_id, reason, description, created_at,
        listings ( id, title, slug, photos, seller_id, seller_profiles ( display_name ) )
      `)
      .neq('reason', 'community_verification_request')
      .in('status', ['resolved', 'dismissed'])
      .order('created_at', { ascending: false })
      .limit(10),
  ])

  const pending: ReportRow[] = (pendingRes.data ?? []).map((r: ReportRow) => ({ ...r, reporter: null }))
  const resolved: ReportRow[] = (resolvedRes.data ?? []).map((r: ReportRow) => ({ ...r, reporter: null }))

  return (
    <div>
      <div className="mb-8">
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 bg-red-50 rounded-xl flex items-center justify-center">
            <Flag className="w-5 h-5 text-red-600" />
          </div>
          <div>
            <h1 className="font-display font-bold text-2xl text-gray-900">Reports</h1>
            <p className="text-sm text-gray-500">
              Listing reports from users
              {pending.length > 0 && (
                <span className="ml-2 bg-red-100 text-red-700 text-xs font-bold px-2 py-0.5 rounded-full">
                  {pending.length} open
                </span>
              )}
            </p>
          </div>
        </div>
      </div>

      {/* Pending reports */}
      <section className="mb-8">
        <div className="flex items-center gap-3 mb-4">
          <div className="w-1 h-6 bg-red-500 rounded-full" />
          <h2 className="font-display font-bold text-lg text-gray-900">Open Reports</h2>
        </div>

        {pending.length === 0 ? (
          <div className="bg-white rounded-2xl border border-gray-200 py-14 text-center">
            <Flag className="w-10 h-10 text-gray-200 mx-auto mb-3" />
            <p className="text-sm text-gray-500 font-medium">No open reports</p>
            <p className="text-xs text-gray-400 mt-1">All reports have been reviewed.</p>
          </div>
        ) : (
          <div className="bg-white rounded-2xl border border-gray-200 overflow-hidden divide-y divide-gray-100">
            {pending.map((report) => (
              <ReportRow key={report.id} report={report} showActions />
            ))}
          </div>
        )}
      </section>

      {/* Recently resolved */}
      {resolved.length > 0 && (
        <section>
          <div className="flex items-center gap-3 mb-4">
            <div className="w-1 h-6 bg-gray-300 rounded-full" />
            <h2 className="font-display font-bold text-lg text-gray-900">Recently Resolved</h2>
          </div>
          <div className="bg-white rounded-2xl border border-gray-200 overflow-hidden divide-y divide-gray-100">
            {resolved.map((report) => (
              <ReportRow key={report.id} report={report} showActions={false} />
            ))}
          </div>
        </section>
      )}
    </div>
  )
}

function ReportRow({ report, showActions }: { report: ReportRow; showActions: boolean }) {
  const listing = report.listings
  const thumb = listing?.photos?.[0]
  const sellerName = listing?.seller_profiles?.display_name ?? 'Unknown Seller'
  const reasonLabel = REASON_LABELS[report.reason] ?? report.reason?.replace(/_/g, ' ') ?? 'Report'

  return (
    <div className="flex items-center gap-4 px-5 py-4 hover:bg-gray-50 transition-colors">
      {/* Listing thumbnail */}
      <div className="w-11 h-11 rounded-xl bg-gray-100 overflow-hidden shrink-0">
        {thumb ? (
          <Image
            src={thumb}
            alt={listing?.title ?? ''}
            width={44}
            height={44}
            className="object-cover w-full h-full"
          />
        ) : (
          <div className="w-full h-full flex items-center justify-center">
            <ImageIcon className="w-4 h-4 text-gray-400" />
          </div>
        )}
      </div>

      {/* Info */}
      <div className="flex-1 min-w-0">
        <div className="flex items-center gap-2 flex-wrap">
          <p className="font-medium text-sm text-gray-900 truncate">
            {listing?.title ?? 'Deleted listing'}
          </p>
          <span className="inline-flex items-center gap-1 text-xs bg-red-100 text-red-700 px-2 py-0.5 rounded-full font-medium shrink-0">
            <Flag className="w-3 h-3" />
            {reasonLabel}
          </span>
        </div>
        <p className="text-xs text-gray-500 mt-0.5">
          {sellerName} · {timeAgo(report.created_at)}
        </p>
        {report.description && (
          <p className="text-xs text-gray-400 mt-0.5 truncate italic">"{report.description}"</p>
        )}
      </div>

      {/* Preview link */}
      {listing?.slug && (
        <Link
          href={`/listing/${listing.slug}`}
          target="_blank"
          className="p-2 rounded-lg hover:bg-gray-100 text-gray-400 hover:text-gray-700 transition-colors shrink-0"
          title="View listing"
        >
          <ExternalLink className="w-4 h-4" />
        </Link>
      )}

      {showActions && (
        <ReportActions
          reportId={report.id}
          reportedUserId={listing?.seller_id ?? null}
          reportedUserName={sellerName}
        />
      )}
    </div>
  )
}
