import { createClient } from '@/lib/supabase/server'
import { formatDate } from '@/lib/utils/formatDate'
import BadgeRequestActions from './BadgeRequestActions'

export const dynamic = 'force-dynamic'

interface Report {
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

export default async function AdminSellersPage() {
  const supabase = await createClient()

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const { data: reports } = await (supabase as any)
    .from('reports')
    .select('id, reporter_id, description, created_at, status')
    .eq('reason', 'community_verification_request')
    .eq('status', 'pending')
    .order('created_at', { ascending: false })

  const typedReports = (reports ?? []) as Report[]

  const userIds = typedReports.map((r) => r.reporter_id)
  const usersMap: Record<string, UserRow> = {}

  if (userIds.length > 0) {
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const { data: users } = await (supabase as any)
      .from('users')
      .select('id, name, city, phone, email')
      .in('id', userIds)

    for (const u of (users ?? []) as UserRow[]) {
      usersMap[u.id] = u
    }
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-display font-bold text-gray-900">Badge Requests</h1>
        <p className="text-gray-500 text-sm mt-1">
          Pending Community Trusted badge verifications ({typedReports.length})
        </p>
      </div>

      {typedReports.length === 0 ? (
        <div className="bg-white rounded-2xl border border-gray-200 p-10 text-center">
          <p className="text-gray-500 text-sm">No pending badge requests</p>
        </div>
      ) : (
        <div className="space-y-3">
          {typedReports.map((report) => {
            const user = usersMap[report.reporter_id]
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
                  <p className="font-semibold text-sm text-gray-900">
                    {user?.name ?? 'Unknown user'}
                    {user?.city && (
                      <span className="ml-2 text-xs font-normal text-gray-500 capitalize">
                        {user.city}
                      </span>
                    )}
                  </p>
                  <p className="text-xs text-gray-500">
                    {user?.phone ?? user?.email ?? report.reporter_id}
                  </p>
                  {parsed.fb_name && (
                    <p className="text-xs text-gray-700">
                      FB name: <span className="font-medium">{parsed.fb_name}</span>
                    </p>
                  )}
                  {parsed.fb_url && /^https:\/\//i.test(parsed.fb_url) && (
                    <a
                      href={parsed.fb_url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-xs text-blue-600 hover:underline truncate block"
                    >
                      {parsed.fb_url}
                    </a>
                  )}
                  <p className="text-xs text-gray-400">
                    Requested {formatDate(report.created_at)}
                  </p>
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
