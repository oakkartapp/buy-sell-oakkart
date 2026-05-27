import { redirect } from 'next/navigation'
import { createClient } from '@/lib/supabase/server'
import { formatDate } from '@/lib/utils/formatDate'
import { ShieldCheck } from 'lucide-react'
import BadgeRequestActions from './BadgeRequestActions'

export const dynamic = 'force-dynamic'

interface BadgeReport {
  id: string
  reporter_id: string
  description: string | null
  created_at: string
  status: string
}

interface UserRow {
  id: string
  name: string | null
  city: string | null
  phone: string | null
  email: string | null
}

export default async function AdminTrustPage() {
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

  const { data: reports } = await s
    .from('reports')
    .select('id, reporter_id, description, created_at, status')
    .eq('reason', 'community_verification_request')
    .eq('status', 'pending')
    .order('created_at', { ascending: false })

  const typedReports: BadgeReport[] = reports ?? []

  const usersMap: Record<string, UserRow> = {}
  const userIds = typedReports.map((r) => r.reporter_id).filter(Boolean)

  if (userIds.length > 0) {
    const { data: users } = await s
      .from('users')
      .select('id, name, city, phone, email')
      .in('id', userIds)

    for (const u of (users ?? []) as UserRow[]) {
      usersMap[u.id] = u
    }
  }

  return (
    <div>
      <div className="mb-8">
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 bg-blue-50 rounded-xl flex items-center justify-center">
            <ShieldCheck className="w-5 h-5 text-blue-600" />
          </div>
          <div>
            <h1 className="font-display font-bold text-2xl text-gray-900">Trust Badges</h1>
            <p className="text-sm text-gray-500">
              Community Trusted badge verification requests
              {typedReports.length > 0 && (
                <span className="ml-2 bg-blue-100 text-blue-700 text-xs font-bold px-2 py-0.5 rounded-full">
                  {typedReports.length} pending
                </span>
              )}
            </p>
          </div>
        </div>
      </div>

      {typedReports.length === 0 ? (
        <div className="bg-white rounded-2xl border border-gray-200 py-16 text-center">
          <ShieldCheck className="w-10 h-10 text-gray-200 mx-auto mb-3" />
          <p className="text-gray-500 text-sm font-medium">No pending badge requests</p>
          <p className="text-gray-400 text-xs mt-1">All requests have been reviewed.</p>
        </div>
      ) : (
        <div className="space-y-3">
          {typedReports.map((report) => {
            const requestUser = usersMap[report.reporter_id]
            let parsed: { fb_name?: string; fb_url?: string } = {}
            try {
              parsed = report.description ? JSON.parse(report.description) : {}
            } catch {
              parsed = {}
            }

            return (
              <div
                key={report.id}
                className="bg-white rounded-2xl border border-gray-200 p-5 flex flex-col sm:flex-row sm:items-center gap-4"
              >
                <div className="flex-1 min-w-0 space-y-1">
                  <div className="flex items-center gap-2 flex-wrap">
                    <p className="font-semibold text-sm text-gray-900">
                      {requestUser?.name ?? 'Unknown user'}
                    </p>
                    {requestUser?.city && (
                      <span className="text-xs text-gray-400 capitalize">{requestUser.city}</span>
                    )}
                  </div>
                  <p className="text-xs text-gray-500">
                    {requestUser?.phone ?? requestUser?.email ?? report.reporter_id}
                  </p>
                  {parsed.fb_name && (
                    <p className="text-xs text-gray-700">
                      FB name:{' '}
                      <span className="font-medium">{parsed.fb_name}</span>
                    </p>
                  )}
                  {parsed.fb_url && /^https:\/\//i.test(parsed.fb_url) && (
                    <a
                      href={parsed.fb_url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-xs text-blue-600 hover:underline truncate block max-w-xs"
                    >
                      {parsed.fb_url}
                    </a>
                  )}
                  <p className="text-xs text-gray-400">Requested {formatDate(report.created_at)}</p>
                </div>

                <BadgeRequestActions reportId={report.id} userId={report.reporter_id} />
              </div>
            )
          })}
        </div>
      )}
    </div>
  )
}
