import Link from 'next/link'
import { Eye, MessageSquare, Package, Award, Store, AlertTriangle, CheckCircle } from 'lucide-react'
import { cn } from '@/lib/utils/cn'

interface BusinessProfileData {
  id: string
  slug: string
  business_name: string
  category: string | null
  description: string | null
  whatsapp: string | null
  logo_url: string | null
  gst_number: string | null
  is_export_ready: boolean
  is_verified: boolean
  subscription_tier: 'free' | 'basic' | 'pro' | 'premium'
  views_count: number
  review_count: number
}

interface BusinessDashboardProps {
  firstName: string
  businessProfile: BusinessProfileData
  enquiriesCount: number
  productsCount: number
  profileScore: number
}

function calcBusinessScore(p: BusinessProfileData): number {
  let score = 0
  if (p.business_name) score += 20
  if (p.description) score += 20
  if (p.whatsapp) score += 20
  if (p.gst_number) score += 20
  if (p.logo_url) score += 10
  if (p.review_count > 0) score += 10
  return Math.min(score, 100)
}

export default function BusinessDashboard({
  firstName,
  businessProfile,
  enquiriesCount,
  productsCount,
  profileScore,
}: BusinessDashboardProps) {
  const isSetupComplete = !!(businessProfile.description && businessProfile.whatsapp)
  const score = calcBusinessScore(businessProfile)

  const stats = [
    {
      label: 'Profile Views',
      value: businessProfile.views_count.toLocaleString('en-IN'),
      icon: Eye,
      color: 'text-blue-600 bg-blue-50',
      href: null as string | null,
    },
    {
      label: 'Enquiries',
      value: String(enquiriesCount),
      icon: MessageSquare,
      color: 'text-amber-600 bg-amber-50',
      href: '/dashboard/leads' as string | null,
    },
    {
      label: 'Products Listed',
      value: String(productsCount),
      icon: Package,
      color: 'text-primary bg-primary/10',
      href: '/dashboard/products' as string | null,
    },
    {
      label: 'Profile Score',
      value: `${score}%`,
      icon: Award,
      color: 'text-teal-600 bg-teal-50',
      href: '/dashboard/profile' as string | null,
    },
  ]

  const completionSteps = [
    {
      key: 'description',
      label: 'Add business description',
      done: !!businessProfile.description,
      href: '/dashboard/profile',
      points: 20,
    },
    {
      key: 'gst',
      label: 'Add GST number (+20% trust)',
      done: !!businessProfile.gst_number,
      href: '/dashboard/profile',
      points: 20,
    },
    {
      key: 'logo',
      label: 'Upload business logo',
      done: !!businessProfile.logo_url,
      href: '/dashboard/profile',
      points: 10,
    },
    {
      key: 'products',
      label: 'Add your first product',
      done: productsCount > 0,
      href: '/dashboard/products',
      points: 10,
    },
    {
      key: 'review',
      label: 'Get your first review',
      done: businessProfile.review_count > 0,
      href: null,
      points: 10,
    },
  ]

  const pendingSteps = completionSteps.filter((s) => !s.done)

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="font-display font-bold text-2xl text-gray-900">My Dashboard</h1>
          <p className="text-sm text-gray-500 mt-1">Welcome back, {firstName}</p>
        </div>
        <Link
          href={`/business/${businessProfile.category ?? 'wholesale'}/${businessProfile.slug}`}
          className="bg-primary hover:bg-primary/90 text-white font-semibold text-sm px-4 py-2.5 rounded-xl flex items-center gap-2 transition-colors"
          target="_blank"
          rel="noopener noreferrer"
        >
          <Store className="w-4 h-4" />
          View Profile
        </Link>
      </div>

      {/* Setup incomplete banner */}
      {!isSetupComplete && (
        <div className="bg-amber-50 border border-amber-200 rounded-2xl p-5 flex items-start gap-4">
          <AlertTriangle className="w-5 h-5 text-amber-500 shrink-0 mt-0.5" />
          <div className="flex-1 min-w-0">
            <p className="font-semibold text-sm text-gray-900">Complete your business profile</p>
            <p className="text-xs text-gray-600 mt-0.5">
              Add your description and WhatsApp number to appear in search results
            </p>
          </div>
          <Link
            href="/dashboard/business/setup"
            className="bg-amber-500 hover:bg-amber-600 text-white text-xs font-semibold px-3 py-2 rounded-xl transition-colors whitespace-nowrap"
          >
            Complete Setup
          </Link>
        </div>
      )}

      {/* Stats */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {stats.map((stat) => {
          const content = (
            <>
              <div className={cn('w-10 h-10 rounded-xl flex items-center justify-center mb-3', stat.color)}>
                <stat.icon className="w-5 h-5" />
              </div>
              <p className="font-mono font-bold text-2xl text-gray-900">{stat.value}</p>
              <p className="text-xs text-gray-500 mt-1">{stat.label}</p>
            </>
          )
          const cardClass = cn(
            'bg-white rounded-2xl border border-gray-200 p-4 transition-all duration-200',
            stat.href && 'hover:shadow-md hover:-translate-y-0.5 cursor-pointer'
          )
          return stat.href ? (
            <Link key={stat.label} href={stat.href} className={cardClass}>{content}</Link>
          ) : (
            <div key={stat.label} className={cardClass}>{content}</div>
          )
        })}
      </div>

      {/* Profile completion */}
      {pendingSteps.length > 0 && (
        <div className="bg-white rounded-2xl border border-gray-200 p-5">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h2 className="font-display font-semibold text-base text-gray-900">
                Strengthen Your Profile
              </h2>
              <p className="text-xs text-gray-500 mt-0.5">
                {pendingSteps.length} step{pendingSteps.length !== 1 ? 's' : ''} to build buyer trust
              </p>
            </div>
            <div className="relative w-14 h-14 shrink-0">
              <svg className="w-14 h-14 -rotate-90" viewBox="0 0 56 56">
                <circle cx="28" cy="28" r="24" fill="none" stroke="#E5E7EB" strokeWidth="4" />
                <circle
                  cx="28" cy="28" r="24" fill="none" stroke="#1A6B3C" strokeWidth="4"
                  strokeLinecap="round"
                  strokeDasharray={`${2 * Math.PI * 24}`}
                  strokeDashoffset={`${2 * Math.PI * 24 * (1 - score / 100)}`}
                  className="transition-all duration-500"
                />
              </svg>
              <span className="absolute inset-0 flex items-center justify-center font-mono font-bold text-sm text-gray-900">
                {score}%
              </span>
            </div>
          </div>
          <div className="space-y-2">
            {pendingSteps.slice(0, 3).map((step) => (
              <div key={step.key} className="flex items-center gap-3 bg-gray-50 rounded-xl p-3">
                <div className="w-5 h-5 rounded-full border-2 border-gray-300 shrink-0" />
                <span className="text-sm text-gray-700 flex-1">{step.label}</span>
                <span className="text-xs text-primary font-medium">+{step.points}%</span>
                {step.href && (
                  <Link href={step.href} className="text-xs text-primary font-semibold hover:underline shrink-0">
                    Fix →
                  </Link>
                )}
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Quick actions */}
      <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
        {[
          { label: 'Edit Profile', href: '/dashboard/profile', icon: Award },
          { label: 'Add Product', href: '/dashboard/products', icon: Package },
          { label: 'View Enquiries', href: '/dashboard/leads', icon: MessageSquare },
        ].map((action) => (
          <Link
            key={action.href}
            href={action.href}
            className="bg-white border border-gray-200 rounded-2xl p-4 hover:shadow-md transition-shadow text-center"
          >
            <action.icon className="w-5 h-5 text-primary mx-auto mb-2" />
            <p className="text-sm font-semibold text-gray-900">{action.label}</p>
          </Link>
        ))}
      </div>

      {/* Verified badge status */}
      {businessProfile.is_verified ? (
        <div className="bg-green-50 border border-green-200 rounded-2xl p-4 flex items-center gap-3">
          <CheckCircle className="w-5 h-5 text-green-600 shrink-0" />
          <div>
            <p className="font-semibold text-sm text-gray-900">Oakkart Verified Business</p>
            <p className="text-xs text-gray-600 mt-0.5">Your business is verified and trusted by buyers</p>
          </div>
        </div>
      ) : (
        <div className="bg-gradient-to-br from-primary/10 to-accent/10 border border-primary/20 rounded-2xl p-5">
          <p className="font-semibold text-sm text-gray-900 mb-1">Upgrade to Business Pro</p>
          <p className="text-xs text-gray-600 mb-3">
            ₹2,999/year — Verified badge + featured placement + unlimited products
          </p>
          <Link
            href="/dashboard/subscription"
            className="inline-block bg-primary hover:bg-primary/90 text-white text-xs font-semibold px-4 py-2 rounded-lg transition-colors"
          >
            See Plans →
          </Link>
        </div>
      )}
    </div>
  )
}
