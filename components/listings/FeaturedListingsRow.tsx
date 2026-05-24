import ListingCard, { type ListingCardData } from './ListingCard'

interface FeaturedListingsRowProps {
  listings: ListingCardData[]
}

export default function FeaturedListingsRow({ listings }: FeaturedListingsRowProps) {
  if (!listings.length) return null

  return (
    <div className="mb-6">
      <div className="flex items-center gap-2 mb-3">
        <span className="bg-amber-500 text-white text-xs font-bold px-2 py-0.5 rounded-md">
          ⭐ FEATURED
        </span>
        <span className="text-xs text-gray-500">Sponsored listings</span>
      </div>

      <div className="flex gap-3 overflow-x-auto scrollbar-hide pb-1">
        {listings.map((listing) => (
          <div key={listing.id} className="w-48 shrink-0">
            <ListingCard listing={listing} compact />
          </div>
        ))}
      </div>
    </div>
  )
}
