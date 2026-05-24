import Link from 'next/link'
import { Package, Eye, MessageSquare, Award } from 'lucide-react'
import { cn } from '@/lib/utils/cn'

interface QuickStatsRowProps {
  activeListings: number
  totalViews: number
  leadsReceived: number
  profileScore: number
}

export default function QuickStatsRow({
  activeListings,
  totalViews,
  leadsReceived,
  profileScore,
}: QuickStatsRowProps) {
  const stats = [
    {
      label: 'Active Listings',
      value: String(activeListings),
      icon: Package,
      color: 'text-primary bg-primary/10',
      href: '/dashboard/listings' as string | null,
    },
    {
      label: 'Total Views',
      value: totalViews.toLocaleString('en-IN'),
      icon: Eye,
      color: 'text-blue-600 bg-blue-50',
      href: null,
    },
    {
      label: 'Leads Received',
      value: String(leadsReceived),
      icon: MessageSquare,
      color: 'text-amber-600 bg-amber-50',
      href: '/dashboard/leads' as string | null,
    },
    {
      label: 'Profile Score',
      value: `${profileScore}%`,
      icon: Award,
      color: 'text-teal-600 bg-teal-50',
      href: '/dashboard/profile' as string | null,
    },
  ]

  return (
    <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
      {stats.map((stat) => {
        const content = (
          <>
            <div
              className={cn(
                'w-10 h-10 rounded-xl flex items-center justify-center mb-3',
                stat.color
              )}
            >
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
          <Link key={stat.label} href={stat.href} className={cardClass}>
            {content}
          </Link>
        ) : (
          <div key={stat.label} className={cardClass}>
            {content}
          </div>
        )
      })}
    </div>
  )
}
