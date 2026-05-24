import { cn } from '@/lib/utils/cn'

type ListingStatus = 'active' | 'pending' | 'sold' | 'expired' | 'rejected'

const STATUS_CONFIG: Record<ListingStatus, { label: string; className: string }> = {
  active: { label: 'Active', className: 'bg-green-100 text-green-700' },
  pending: { label: 'Under Review', className: 'bg-amber-100 text-amber-700' },
  sold: { label: 'Sold', className: 'bg-blue-100 text-blue-700' },
  expired: { label: 'Expired', className: 'bg-gray-100 text-gray-500' },
  rejected: { label: 'Rejected', className: 'bg-red-100 text-red-600' },
}

interface ListingStatusBadgeProps {
  status: string
}

export default function ListingStatusBadge({ status }: ListingStatusBadgeProps) {
  const config = STATUS_CONFIG[status as ListingStatus] ?? STATUS_CONFIG.expired

  return (
    <span
      className={cn(
        'inline-flex items-center text-xs font-medium px-2 py-0.5 rounded-full whitespace-nowrap',
        config.className
      )}
    >
      {config.label}
    </span>
  )
}
