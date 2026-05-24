import Link from 'next/link'

interface UserProfile {
  name: string | null
  phone: string | null
}

interface SellerProfileData {
  display_name?: string | null
  total_listings?: number | null
  review_count?: number | null
}

interface ProfileCompletionWidgetProps {
  profile: UserProfile | null
  sellerProfile: SellerProfileData | null
  score: number
}

export default function ProfileCompletionWidget({
  profile,
  sellerProfile,
  score,
}: ProfileCompletionWidgetProps) {
  if (score >= 100) return null

  const steps = [
    {
      key: 'name',
      label: 'Add your name',
      done: !!profile?.name,
      href: '/dashboard/profile',
      points: 20,
    },
    {
      key: 'phone',
      label: 'Verify mobile number',
      done: !!profile?.phone,
      href: '/dashboard/profile',
      points: 20,
    },
    {
      key: 'listing',
      label: 'Post your first listing',
      done: (sellerProfile?.total_listings ?? 0) > 0,
      href: '/post',
      points: 20,
    },
    {
      key: 'display_name',
      label: 'Set your seller display name',
      done: !!sellerProfile?.display_name,
      href: '/dashboard/profile',
      points: 10,
    },
    {
      key: 'review',
      label: 'Get your first review',
      done: (sellerProfile?.review_count ?? 0) > 0,
      href: null,
      points: 20,
    },
  ]

  const pendingSteps = steps.filter((s) => !s.done)
  const circumference = 2 * Math.PI * 24

  return (
    <div className="bg-white rounded-2xl border border-gray-200 p-5">
      <div className="flex items-center justify-between mb-4">
        <div>
          <h2 className="font-display font-semibold text-base text-gray-900">
            Complete Your Profile
          </h2>
          <p className="text-xs text-gray-500 mt-0.5">
            {pendingSteps.length} step{pendingSteps.length !== 1 ? 's' : ''} remaining to become a
            Verified Seller
          </p>
        </div>

        {/* Circular progress */}
        <div className="relative w-14 h-14 shrink-0">
          <svg className="w-14 h-14 -rotate-90" viewBox="0 0 56 56">
            <circle cx="28" cy="28" r="24" fill="none" stroke="#E5E7EB" strokeWidth="4" />
            <circle
              cx="28"
              cy="28"
              r="24"
              fill="none"
              stroke="#1A6B3C"
              strokeWidth="4"
              strokeLinecap="round"
              strokeDasharray={`${circumference}`}
              strokeDashoffset={`${circumference * (1 - score / 100)}`}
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
              <Link
                href={step.href}
                className="text-xs text-primary font-semibold hover:underline shrink-0"
              >
                Fix →
              </Link>
            )}
          </div>
        ))}
      </div>
    </div>
  )
}
