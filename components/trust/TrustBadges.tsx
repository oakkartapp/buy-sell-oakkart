import { Phone, MessageCircle, Users, Building2, ShieldCheck, Calendar, Zap } from 'lucide-react'
import { cn } from '@/lib/utils/cn'
import { formatMemberSince } from '@/lib/utils/formatDate'

interface TrustData {
  phone_verified?: boolean
  whatsapp_verified?: boolean
  community_verified?: boolean
  gst_verified?: boolean
  id_verified?: boolean
}

interface TrustBadgesProps {
  trust: TrustData
  memberSince?: string | null
  responseRate?: number | null
  size?: 'sm' | 'md'
}

const BADGES = [
  {
    key: 'phone_verified' as const,
    label: 'Phone Verified',
    icon: Phone,
    className: 'bg-green-50 text-green-700 border-green-200',
  },
  {
    key: 'whatsapp_verified' as const,
    label: 'WhatsApp Active',
    icon: MessageCircle,
    className: 'bg-emerald-50 text-emerald-700 border-emerald-200',
  },
  {
    key: 'community_verified' as const,
    label: 'Community Trusted',
    icon: Users,
    className: 'bg-blue-50 text-blue-700 border-blue-200',
  },
  {
    key: 'gst_verified' as const,
    label: 'GST Verified',
    icon: Building2,
    className: 'bg-purple-50 text-purple-700 border-purple-200',
  },
  {
    key: 'id_verified' as const,
    label: 'ID Verified',
    icon: ShieldCheck,
    className: 'bg-primary/10 text-primary border-primary/20',
  },
]

export function TrustBadges({ trust, memberSince, responseRate, size = 'md' }: TrustBadgesProps) {
  const activeBadges = BADGES.filter((b) => trust[b.key])
  const isSm = size === 'sm'

  return (
    <div>
      {activeBadges.length > 0 && (
        <div className="flex flex-wrap gap-1.5 mb-2">
          {activeBadges.map((badge) => (
            <span
              key={badge.key}
              title={badge.label}
              className={cn(
                'inline-flex items-center gap-1 border rounded-full font-medium',
                isSm ? 'px-2 py-0.5 text-[10px]' : 'px-2.5 py-1 text-xs',
                badge.className
              )}
            >
              <badge.icon className={isSm ? 'w-2.5 h-2.5' : 'w-3 h-3'} />
              {badge.label}
            </span>
          ))}
        </div>
      )}

      <div className="flex items-center gap-3 flex-wrap">
        {memberSince && (
          <span className="text-xs text-gray-500 flex items-center gap-1">
            <Calendar className="w-3 h-3" />
            Member since {formatMemberSince(memberSince)}
          </span>
        )}
        {responseRate != null && responseRate > 0 && (
          <span className="text-xs text-gray-500 flex items-center gap-1">
            <Zap className="w-3 h-3" />
            {responseRate}% response rate
          </span>
        )}
      </div>
    </div>
  )
}
