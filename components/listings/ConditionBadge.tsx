import Badge from '@/components/ui/Badge'
import type { ListingCondition } from '@/lib/types'

interface ConditionBadgeProps {
  condition: ListingCondition | null
}

const conditionLabels: Record<ListingCondition, string> = {
  new: 'New',
  like_new: 'Like New',
  good: 'Good',
  fair: 'Fair',
}

const conditionVariants: Record<ListingCondition, 'new' | 'verified' | 'default' | 'sold'> = {
  new: 'new',
  like_new: 'verified',
  good: 'default',
  fair: 'sold',
}

export default function ConditionBadge({ condition }: ConditionBadgeProps) {
  if (!condition) return null
  return (
    <Badge variant={conditionVariants[condition]}>
      {conditionLabels[condition]}
    </Badge>
  )
}
