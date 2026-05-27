import { redirect } from 'next/navigation'
import Link from 'next/link'
import { createClient } from '@/lib/supabase/server'
import {
  ClipboardList,
  ShieldCheck,
  Flag,
  Users,
  TrendingUp,
  ChevronRight,
} from 'lucide-react'
import { timeAgo } from '@/lib/utils/formatDate'
import { cn } from '@/lib/utils/cn'

export const dynamic = 'force-dynamic'

interface PendingListing {
  id: string
  title: string
  category: string
  city: string
  created_at: string
  seller_profiles: { display_name: string | null } | null
}

interface PendingBadge {
  id: string
  reporter_id: string
  created_at: string
}

interface PendingReport {
  id: string
  reason: string
  created_at: string
  listings: { title: string | null } | null
}

export default async function AdminCommandCenter() {
  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()
  if (!user) redirect('/login')

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const s = supabase as any

  const { data: userData } = await s
    .from('users')
    .select('user_type, name')
    .eq('id', user.id)
    .single()

  if (userData?.user_type !== 'admin') redirect('/dashboard')

  const [
    totalUsersRes,
    activeListingsRes,
    pendingCountRes,
    badgeCountRes,
    reportsCountRes,
    todayUsersRes,
    pendingListingsRes,
    pendingBadgesRes,
    pendingReportsRes,
  ] = await Promise.all([
    s.from('users').select('id', { count: 'exact', head: true }),
    s.from('listings').select('id', { count: 'exact', head: true }).eq('status', 'active'),
    s.from('listings').select('id', { count: 'exact', head: true }).eq('status', 'pending'),
    s.from('reports').select('id', { count: 'exact', head: true })
      .eq('reason', 'community_verification_request').eq('status', 'pending'),
    s.from('reports').select('id', { count: 'exact', head: true })
      .neq('reason', 'community_verification_request').eq('status', 'pending'),
    s.from('users').select('id', { count: 'exact', head: true })
      .gte('created_at', new Date(Date.now() - 24 * 60 * 60 * 1000).toISOString()),
    s.from('listings')
      .select('id, title, category, city, created_at, seller_profiles(display_name)')
      .eq('status', 'pending')
      .order('created_at', { ascending: true })
      .limit(3),
    s.from('reports')
      .select('id, reporter_id, created_at')
      .eq('reason', 'community_verification_request')
      .eq('status', 'pending')
      .order('created_at', { ascending: true })
      .limit(3),
    s.from('reports')
      .select('id, reason, created_at, listings(title)')
      .neq('reason', 'community_verification_request')
      .eq('status', 'pending')
      .order('created_at', { ascending: true })
      .limit(3),
  ])

  const stats = {
    totalUsers: (totalUsersRes.count as number | null) ?? 0,
    activeListings: (activeListingsRes.count as number | null) ?? 0,
    pendingListings: (pendingCountRes.count as number | null) ?? 0,
    badgeRequests: (badgeCountRes.count as number | null) ?? 0,
    pendingReports: (reportsCountRes.count as number | null) ?? 0,
    todayUsers: (todayUsersRes.count as number | null) ?? 0,
  }

  const pendingListings: PendingListing[] = pendingListingsRes.data ?? []
  const pendingBadges: PendingBadge[] = pendingBadgesRes.data ?? []
  const pendingReports: PendingReport[] = pendingReportsRes.data ?? []

  const hour = new Date().getHours()
  const greeting = hour < 12 ? 'Good morning' : hour < 17 ? 'Good afternoon' : 'Good evening'
  const firstName = (userData?.name as string | null)?.split(' ')[0] ?? 'Admin'

  const totalUrgent = stats.pendingListings + stats.badgeRequests + stats.pendingReports

  return (
    <div>
      {/* Header */}
      <div className="mb-8">
        <div className="flex items-center gap-3">
          <h1 className="font-display font-bold text-2xl text-gray-900">
            {greeting}, {firstName}
          </h1>
          {totalUrgent > 0 && (
            <span className="bg-red-100 text-red-700 text-xs font-bold px-2.5 py-1 rounded-full">
              {totalUrgent} pending
            </span>
          )}
        </div>
        <p className="text-sm text-gray-500 mt-1">
          {totalUrgent === 0
            ? 'All queues are clear. Great work!'
            : `${totalUrgent} item${totalUrgent !== 1 ? 's' : ''} need your attention.`}
        </p>
      </div>

      {/* Stats grid */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3 mb-8">
        <StatCard
          label="Total Users"
          value={stats.totalUsers}
          sub={stats.todayUsers > 0 ? `+${stats.todayUsers} today` : undefined}
          icon={Users}
          color="blue"
        />
        <StatCard
          label="Active Listings"
          value={stats.activeListings}
          icon={TrendingUp}
          color="green"
        />
        <StatCard
          label="Pending Approval"
          value={stats.pendingListings}
          icon={ClipboardList}
          color={stats.pendingListings > 0 ? 'amber' : 'green'}
          urgent={stats.pendingListings > 0}
          href="/admin/listings"
        />
        <StatCard
          label="Badge Requests"
          value={stats.badgeRequests}
          icon={ShieldCheck}
          color={stats.badgeRequests > 0 ? 'blue' : 'green'}
          urgent={stats.badgeRequests > 0}
          href="/admin/trust"
        />
        <StatCard
          label="Open Reports"
          value={stats.pendingReports}
          icon={Flag}
          color={stats.pendingReports > 0 ? 'red' : 'green'}
          urgent={stats.pendingReports > 0}
          href="/admin/reports"
        />
      </div>

      {/* Queue previews */}
      <div className="grid lg:grid-cols-3 gap-5">
        <QueuePreview
          title="Listings Pending"
          count={stats.pendingListings}
          href="/admin/listings"
          accentColor="bg-amber-500"
          emptyText="Queue is clear"
        >
          {pendingListings.map((l) => (
            <div key={l.id} className="px-4 py-3 border-b border-gray-50 last:border-0">
              <p className="text-sm font-medium text-gray-900 truncate">{l.title}</p>
              <p className="text-xs text-gray-400 mt-0.5 truncate">
                {l.seller_profiles?.display_name ?? '—'} · {l.category} · {l.city} ·{' '}
                {timeAgo(l.created_at)}
              </p>
            </div>
          ))}
        </QueuePreview>

        <QueuePreview
          title="Badge Requests"
          count={stats.badgeRequests}
          href="/admin/trust"
          accentColor="bg-blue-500"
          emptyText="No pending requests"
        >
          {pendingBadges.map((r) => (
            <div key={r.id} className="px-4 py-3 border-b border-gray-50 last:border-0">
              <p className="text-sm font-medium text-gray-900 font-mono">
                {r.reporter_id.slice(0, 8)}…
              </p>
              <p className="text-xs text-gray-400 mt-0.5">Community Trusted · {timeAgo(r.created_at)}</p>
            </div>
          ))}
        </QueuePreview>

        <QueuePreview
          title="Reports"
          count={stats.pendingReports}
          href="/admin/reports"
          accentColor="bg-red-500"
          emptyText="No open reports"
        >
          {pendingReports.map((r) => (
            <div key={r.id} className="px-4 py-3 border-b border-gray-50 last:border-0">
              <p className="text-sm font-medium text-gray-900 capitalize">
                {r.listings?.title ? (
                  <span className="truncate block">{r.listings.title}</span>
                ) : (
                  r.reason?.replace(/_/g, ' ') ?? 'Report'
                )}
              </p>
              <p className="text-xs text-gray-400 mt-0.5 capitalize">
                {r.reason?.replace(/_/g, ' ')} · {timeAgo(r.created_at)}
              </p>
            </div>
          ))}
        </QueuePreview>
      </div>
    </div>
  )
}

function StatCard({
  label,
  value,
  sub,
  icon: Icon,
  color,
  urgent,
  href,
}: {
  label: string
  value: number
  sub?: string
  icon: React.ComponentType<{ className?: string }>
  color: 'blue' | 'green' | 'amber' | 'red'
  urgent?: boolean
  href?: string
}) {
  const iconColors = {
    blue: 'bg-blue-50 text-blue-600',
    green: 'bg-green-50 text-green-600',
    amber: 'bg-amber-50 text-amber-600',
    red: 'bg-red-50 text-red-600',
  }

  const card = (
    <div
      className={cn(
        'bg-white rounded-2xl border p-4 transition-shadow',
        urgent ? 'border-amber-200' : 'border-gray-200',
        href && 'hover:shadow-sm cursor-pointer'
      )}
    >
      <div className="flex items-start justify-between mb-3">
        <div className={cn('w-9 h-9 rounded-xl flex items-center justify-center', iconColors[color])}>
          <Icon className="w-4 h-4" />
        </div>
        {href && <ChevronRight className="w-4 h-4 text-gray-300 mt-0.5" />}
      </div>
      <p className="font-display font-bold text-2xl text-gray-900">
        {value.toLocaleString('en-IN')}
      </p>
      <p className="text-xs text-gray-500 mt-0.5 leading-tight">{label}</p>
      {sub && <p className="text-xs text-primary mt-1">{sub}</p>}
    </div>
  )

  if (href) return <Link href={href}>{card}</Link>
  return card
}

function QueuePreview({
  title,
  count,
  href,
  accentColor,
  emptyText,
  children,
}: {
  title: string
  count: number
  href: string
  accentColor: string
  emptyText: string
  children: React.ReactNode
}) {
  return (
    <div className="bg-white rounded-2xl border border-gray-200 overflow-hidden">
      <div className="flex items-center justify-between px-4 py-3 border-b border-gray-100">
        <div className="flex items-center gap-2">
          <div className={cn('w-1 h-4 rounded-full', accentColor)} />
          <p className="font-display font-semibold text-sm text-gray-900">{title}</p>
          {count > 0 && (
            <span className="bg-gray-100 text-gray-600 text-xs font-bold px-2 py-0.5 rounded-full">
              {count}
            </span>
          )}
        </div>
        <Link
          href={href}
          className="text-xs text-primary font-medium hover:underline flex items-center gap-0.5"
        >
          View all <ChevronRight className="w-3 h-3" />
        </Link>
      </div>
      {count === 0 ? (
        <div className="px-4 py-8 text-center">
          <p className="text-xs text-gray-400">{emptyText}</p>
        </div>
      ) : (
        <div>{children}</div>
      )}
    </div>
  )
}
