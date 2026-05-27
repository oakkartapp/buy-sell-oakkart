import { redirect } from 'next/navigation'
import { createClient } from '@/lib/supabase/server'
import { timeAgo } from '@/lib/utils/formatDate'
import { Users, ShieldOff, CheckCircle } from 'lucide-react'
import UserActions from './UserActions'

export const dynamic = 'force-dynamic'

interface UserRow {
  id: string
  name: string | null
  phone: string | null
  email: string | null
  city: string | null
  user_type: string
  is_verified: boolean
  is_banned: boolean | null
  created_at: string
}

const USER_TYPE_STYLES: Record<string, string> = {
  admin: 'bg-purple-100 text-purple-700',
  seller: 'bg-green-100 text-green-700',
  business: 'bg-teal-100 text-teal-700',
  buyer: 'bg-gray-100 text-gray-600',
}

export default async function AdminUsersPage({
  searchParams,
}: {
  searchParams: { q?: string; filter?: string }
}) {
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

  const q = searchParams.q?.trim() ?? ''
  const filter = searchParams.filter ?? 'all'

  let query = s
    .from('users')
    .select('id, name, phone, email, city, user_type, is_verified, is_banned, created_at')
    .order('created_at', { ascending: false })
    .limit(50)

  if (q) {
    query = query.or(`name.ilike.%${q}%,phone.ilike.%${q}%,email.ilike.%${q}%`)
  }

  if (filter === 'banned') {
    query = query.eq('is_banned', true)
  } else if (filter === 'sellers') {
    query = query.eq('user_type', 'seller')
  } else if (filter === 'verified') {
    query = query.eq('is_verified', true)
  }

  const [usersRes, totalRes, bannedRes] = await Promise.all([
    query,
    s.from('users').select('id', { count: 'exact', head: true }),
    s.from('users').select('id', { count: 'exact', head: true }).eq('is_banned', true),
  ])

  const users: UserRow[] = usersRes.data ?? []
  const totalUsers: number = (totalRes.count as number | null) ?? 0
  const bannedCount: number = (bannedRes.count as number | null) ?? 0

  const FILTERS = [
    { value: 'all', label: 'All Users' },
    { value: 'sellers', label: 'Sellers' },
    { value: 'verified', label: 'Verified' },
    { value: 'banned', label: 'Banned' },
  ]

  return (
    <div>
      <div className="mb-8">
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 bg-gray-100 rounded-xl flex items-center justify-center">
            <Users className="w-5 h-5 text-gray-600" />
          </div>
          <div>
            <h1 className="font-display font-bold text-2xl text-gray-900">User Lookup</h1>
            <p className="text-sm text-gray-500">
              {totalUsers.toLocaleString('en-IN')} total users
              {bannedCount > 0 && (
                <span className="ml-2 bg-red-100 text-red-700 text-xs font-bold px-2 py-0.5 rounded-full">
                  {bannedCount} banned
                </span>
              )}
            </p>
          </div>
        </div>
      </div>

      {/* Search + filter bar */}
      <div className="flex flex-col sm:flex-row gap-3 mb-6">
        <form method="GET" className="flex-1 flex gap-2">
          <input
            name="q"
            defaultValue={q}
            placeholder="Search by name, phone or email…"
            className="flex-1 border border-gray-300 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:border-primary"
          />
          {filter !== 'all' && <input type="hidden" name="filter" value={filter} />}
          <button
            type="submit"
            className="px-4 py-2.5 bg-primary text-white text-sm font-semibold rounded-xl hover:bg-primary/90 transition-colors"
          >
            Search
          </button>
        </form>

        <div className="flex gap-2 overflow-x-auto">
          {FILTERS.map((f) => (
            <a
              key={f.value}
              href={`/admin/users?filter=${f.value}${q ? `&q=${encodeURIComponent(q)}` : ''}`}
              className={`px-3 py-2.5 rounded-xl text-xs font-semibold whitespace-nowrap transition-colors ${
                filter === f.value
                  ? 'bg-primary text-white'
                  : 'bg-white border border-gray-200 text-gray-600 hover:bg-gray-50'
              }`}
            >
              {f.label}
            </a>
          ))}
        </div>
      </div>

      {users.length === 0 ? (
        <div className="bg-white rounded-2xl border border-gray-200 py-14 text-center">
          <Users className="w-10 h-10 text-gray-200 mx-auto mb-3" />
          <p className="text-sm text-gray-500 font-medium">No users found</p>
          {q && <p className="text-xs text-gray-400 mt-1">Try a different search term.</p>}
        </div>
      ) : (
        <div className="bg-white rounded-2xl border border-gray-200 overflow-hidden">
          {/* Table header — desktop */}
          <div className="hidden sm:grid grid-cols-[1fr_120px_100px_100px_80px] gap-4 px-5 py-3 border-b border-gray-100 bg-gray-50 text-xs font-semibold text-gray-500 uppercase tracking-wide">
            <span>User</span>
            <span>Location</span>
            <span>Type</span>
            <span>Joined</span>
            <span></span>
          </div>

          <div className="divide-y divide-gray-100">
            {users.map((u) => (
              <div
                key={u.id}
                className={`flex sm:grid sm:grid-cols-[1fr_120px_100px_100px_80px] gap-4 items-center px-5 py-4 hover:bg-gray-50 transition-colors ${
                  u.is_banned ? 'opacity-60' : ''
                }`}
              >
                {/* User info */}
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 flex-wrap">
                    <p className="font-medium text-sm text-gray-900">
                      {u.name ?? 'No name'}
                    </p>
                    {u.is_banned && (
                      <span className="inline-flex items-center gap-1 text-xs bg-red-100 text-red-700 px-2 py-0.5 rounded-full font-medium">
                        <ShieldOff className="w-3 h-3" />
                        Banned
                      </span>
                    )}
                    {u.is_verified && (
                      <span className="inline-flex items-center gap-1 text-xs bg-green-100 text-green-700 px-2 py-0.5 rounded-full font-medium">
                        <CheckCircle className="w-3 h-3" />
                        Verified
                      </span>
                    )}
                  </div>
                  <p className="text-xs text-gray-500 mt-0.5">
                    {u.phone ?? u.email ?? u.id.slice(0, 8)}
                  </p>
                </div>

                {/* City */}
                <span className="hidden sm:block text-sm text-gray-600 capitalize truncate">
                  {u.city ?? '—'}
                </span>

                {/* Type badge */}
                <div className="hidden sm:block">
                  <span
                    className={`text-xs font-semibold px-2.5 py-1 rounded-full capitalize ${
                      USER_TYPE_STYLES[u.user_type] ?? 'bg-gray-100 text-gray-600'
                    }`}
                  >
                    {u.user_type}
                  </span>
                </div>

                {/* Joined */}
                <span className="hidden sm:block text-xs text-gray-400">
                  {timeAgo(u.created_at)}
                </span>

                {/* Actions */}
                <UserActions
                  userId={u.id}
                  userName={u.name ?? 'User'}
                  isBanned={u.is_banned ?? false}
                />
              </div>
            ))}
          </div>
        </div>
      )}

      {users.length === 50 && (
        <p className="text-center text-xs text-gray-400 mt-4">
          Showing first 50 results. Use search to narrow down.
        </p>
      )}
    </div>
  )
}
