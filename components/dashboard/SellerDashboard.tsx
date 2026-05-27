import Link from 'next/link'
import { Plus } from 'lucide-react'
import ProfileCompletionWidget from '@/components/dashboard/ProfileCompletionWidget'
import QuickStatsRow from '@/components/dashboard/QuickStatsRow'
import RecentListings, { type RecentListingData } from '@/components/dashboard/RecentListings'
import RecentLeads, { type RecentLeadData } from '@/components/dashboard/RecentLeads'
import UpgradePrompt from '@/components/dashboard/UpgradePrompt'

interface SellerDashboardProps {
  firstName: string
  profileScore: number
  activeCount: number
  totalViews: number
  leadsCount: number
  recentListings: RecentListingData[]
  recentLeads: RecentLeadData[]
  userProfile: { name: string | null; phone: string | null } | null
  sellerProfile: {
    subscription_tier: 'free' | 'basic' | 'pro' | null
    display_name: string | null
    total_listings: number | null
    review_count: number | null
  } | null
}

export default function SellerDashboard({
  firstName,
  profileScore,
  activeCount,
  totalViews,
  leadsCount,
  recentListings,
  recentLeads,
  userProfile,
  sellerProfile,
}: SellerDashboardProps) {
  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="font-display font-bold text-2xl text-gray-900">My Dashboard</h1>
          <p className="text-sm text-gray-500 mt-1">Welcome back, {firstName}</p>
        </div>
        <Link
          href="/post"
          className="bg-primary hover:bg-primary/90 text-white font-semibold text-sm px-4 py-2.5 rounded-xl flex items-center gap-2 transition-colors"
        >
          <Plus className="w-4 h-4" />
          Post Listing
        </Link>
      </div>

      <ProfileCompletionWidget
        profile={userProfile}
        sellerProfile={sellerProfile}
        score={profileScore}
      />

      <QuickStatsRow
        activeListings={activeCount}
        totalViews={totalViews}
        leadsReceived={leadsCount}
        profileScore={profileScore}
      />

      <RecentListings listings={recentListings} />

      <RecentLeads leads={recentLeads} />

      {(!sellerProfile || sellerProfile.subscription_tier === 'free') && <UpgradePrompt />}
    </div>
  )
}
