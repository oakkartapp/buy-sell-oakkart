import Link from 'next/link'
import { ShoppingBag, Heart, MessageSquare, Search } from 'lucide-react'

interface BuyerDashboardProps {
  firstName: string
  savedCount: number
}

export default function BuyerDashboard({ firstName, savedCount }: BuyerDashboardProps) {
  const actions = [
    {
      icon: ShoppingBag,
      label: 'Browse Market',
      description: 'Find second-hand items near you',
      href: '/market',
      color: 'bg-primary/10 text-primary',
    },
    {
      icon: Search,
      label: 'Find Services',
      description: 'Hire local service professionals',
      href: '/services',
      color: 'bg-blue-50 text-blue-600',
    },
    {
      icon: MessageSquare,
      label: 'Post Requirement',
      description: 'Tell sellers what you need',
      href: '/post-requirement',
      color: 'bg-amber-50 text-amber-600',
    },
    {
      icon: Heart,
      label: 'Saved Items',
      description: `${savedCount} item${savedCount !== 1 ? 's' : ''} saved`,
      href: '/dashboard/wishlist',
      color: 'bg-rose-50 text-rose-500',
    },
  ]

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display font-bold text-2xl text-gray-900">My Dashboard</h1>
        <p className="text-sm text-gray-500 mt-1">Welcome back, {firstName}</p>
      </div>

      {/* Saved count card */}
      {savedCount > 0 && (
        <Link
          href="/dashboard/wishlist"
          className="flex items-center justify-between bg-white border border-gray-200 rounded-2xl p-5 hover:shadow-md transition-shadow"
        >
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 bg-rose-50 rounded-xl flex items-center justify-center">
              <Heart className="w-6 h-6 text-rose-500" />
            </div>
            <div>
              <p className="font-bold text-2xl text-gray-900 font-mono">{savedCount}</p>
              <p className="text-sm text-gray-500">Saved listings</p>
            </div>
          </div>
          <span className="text-primary text-sm font-medium">View all →</span>
        </Link>
      )}

      {/* Quick actions */}
      <div>
        <h2 className="font-display font-semibold text-base text-gray-900 mb-3">Quick Actions</h2>
        <div className="grid grid-cols-2 gap-3">
          {actions.map((action) => (
            <Link
              key={action.href}
              href={action.href}
              className="bg-white border border-gray-200 rounded-2xl p-4 hover:shadow-md hover:-translate-y-0.5 transition-all duration-200"
            >
              <div className={`w-10 h-10 rounded-xl flex items-center justify-center mb-3 ${action.color}`}>
                <action.icon className="w-5 h-5" />
              </div>
              <p className="font-semibold text-sm text-gray-900">{action.label}</p>
              <p className="text-xs text-gray-500 mt-0.5">{action.description}</p>
            </Link>
          ))}
        </div>
      </div>

      {/* Upgrade to seller CTA */}
      <div className="bg-gradient-to-br from-primary/5 to-accent/5 border border-primary/20 rounded-2xl p-5">
        <p className="font-semibold text-sm text-gray-900 mb-1">Want to sell on Oakkart?</p>
        <p className="text-xs text-gray-600 mb-3">
          List your items for free. Reach thousands of buyers in your city.
        </p>
        <Link
          href="/dashboard/profile"
          className="inline-block bg-primary hover:bg-primary/90 text-white text-xs font-semibold px-4 py-2 rounded-lg transition-colors"
        >
          Become a Seller →
        </Link>
      </div>
    </div>
  )
}
