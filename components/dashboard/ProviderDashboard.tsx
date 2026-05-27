import Link from 'next/link'
import { Wrench, CalendarCheck, MessageSquare, Package, Star, AlertCircle, Plus, ExternalLink } from 'lucide-react'
import RecentLeads, { type RecentLeadData } from '@/components/dashboard/RecentLeads'

interface ProviderProfile {
  id: string
  slug: string
  business_name: string
  service_category: string | null
  whatsapp: string | null
  areas_served: string[]
  portfolio_photos: string[]
  rating: number | null
  review_count: number
  total_bookings: number
  is_verified: boolean
  subscription_tier: string
}

interface ProviderDashboardProps {
  firstName: string
  providerProfile: ProviderProfile
  packagesCount: number
  leadsCount: number
  recentLeads: RecentLeadData[]
}

function completionSteps(p: ProviderProfile): { label: string; done: boolean }[] {
  return [
    { label: 'Add service category', done: !!p.service_category },
    { label: 'Add WhatsApp number', done: !!p.whatsapp },
    { label: 'Add areas served', done: p.areas_served.length > 0 },
    { label: 'Upload portfolio photo', done: p.portfolio_photos.length > 0 },
  ]
}

function calcScore(p: ProviderProfile, packagesCount: number): number {
  let score = 0
  if (p.service_category) score += 25
  if (p.whatsapp) score += 25
  if (p.areas_served.length > 0) score += 20
  if (p.portfolio_photos.length > 0) score += 15
  if (packagesCount > 0) score += 10
  if (p.review_count > 0) score += 5
  return Math.min(score, 100)
}

export default function ProviderDashboard({
  firstName,
  providerProfile,
  packagesCount,
  leadsCount,
  recentLeads,
}: ProviderDashboardProps) {
  const isIncomplete = !providerProfile.service_category
  const steps = completionSteps(providerProfile)
  const score = calcScore(providerProfile, packagesCount)

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="font-display font-bold text-2xl text-gray-900">My Services</h1>
          <p className="text-sm text-gray-500 mt-1">Welcome back, {firstName}</p>
        </div>
        <Link
          href="/dashboard/provider/packages"
          className="bg-indigo-600 hover:bg-indigo-700 text-white font-semibold text-sm px-4 py-2.5 rounded-xl flex items-center gap-2 transition-colors"
        >
          <Plus className="w-4 h-4" />
          Add Package
        </Link>
      </div>

      {/* Incomplete profile warning */}
      {isIncomplete && (
        <div className="rounded-xl p-4 flex items-start gap-3 bg-amber-50 border border-amber-200">
          <AlertCircle className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
          <div className="flex-1">
            <p className="font-semibold text-sm text-amber-900 mb-1">
              Complete your profile to appear in search results
            </p>
            <p className="text-sm text-amber-800">
              Customers can&apos;t find you until you add your service category and contact details.
            </p>
          </div>
          <Link
            href="/dashboard/provider/setup"
            className="text-sm font-semibold text-amber-700 whitespace-nowrap shrink-0 hover:underline"
          >
            Complete Setup →
          </Link>
        </div>
      )}

      {/* Stats row */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        {[
          { label: 'Total Bookings', value: providerProfile.total_bookings, icon: CalendarCheck, color: 'text-indigo-600' },
          { label: 'Open Leads', value: leadsCount, icon: MessageSquare, color: 'text-green-600' },
          { label: 'Packages', value: packagesCount, icon: Package, color: 'text-amber-600' },
          { label: 'Rating', value: providerProfile.review_count > 0 ? `${providerProfile.rating ?? '—'} ★` : '—', icon: Star, color: 'text-yellow-500' },
        ].map((stat) => (
          <div key={stat.label} className="bg-white rounded-xl border border-gray-200 p-4">
            <div className="flex items-center gap-2 mb-1">
              <stat.icon className={`w-4 h-4 ${stat.color}`} />
              <p className="text-xs text-gray-500">{stat.label}</p>
            </div>
            <p className="font-display font-bold text-xl text-gray-900">{stat.value}</p>
          </div>
        ))}
      </div>

      {/* Profile completion */}
      <div className="bg-white rounded-xl border border-gray-200 p-5">
        <div className="flex items-center justify-between mb-3">
          <p className="font-semibold text-sm text-gray-900">Profile Completion</p>
          <span className="text-sm font-bold text-indigo-600">{score}%</span>
        </div>
        <div className="h-2 bg-gray-100 rounded-full overflow-hidden mb-4">
          <div
            className="h-full bg-indigo-600 rounded-full transition-all duration-500"
            style={{ width: `${score}%` }}
          />
        </div>
        <div className="space-y-2">
          {steps.map((step) => (
            <div key={step.label} className="flex items-center gap-2">
              <div className={`w-4 h-4 rounded-full border-2 flex items-center justify-center shrink-0 ${step.done ? 'bg-green-500 border-green-500' : 'border-gray-300'}`}>
                {step.done && <span className="text-white text-[8px] font-bold">✓</span>}
              </div>
              <span className={`text-sm ${step.done ? 'text-gray-400 line-through' : 'text-gray-700'}`}>
                {step.label}
              </span>
            </div>
          ))}
        </div>
      </div>

      {/* Quick actions */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        {[
          { label: 'Edit Profile', href: '/dashboard/provider/profile', icon: Wrench },
          { label: 'Manage Packages', href: '/dashboard/provider/packages', icon: Package },
          { label: 'View Public Page', href: `/provider/${providerProfile.slug}`, icon: ExternalLink },
          { label: 'View Leads', href: '/dashboard/leads', icon: MessageSquare },
        ].map((action) => (
          <Link
            key={action.label}
            href={action.href}
            className="flex items-center gap-2 bg-white border border-gray-200 rounded-xl p-4 text-sm font-medium text-gray-700 hover:border-indigo-300 hover:bg-indigo-50 transition-colors"
          >
            <action.icon className="w-4 h-4 text-indigo-600 shrink-0" />
            {action.label}
          </Link>
        ))}
      </div>

      {/* Recent leads */}
      {recentLeads.length > 0 && (
        <RecentLeads leads={recentLeads} />
      )}
    </div>
  )
}
