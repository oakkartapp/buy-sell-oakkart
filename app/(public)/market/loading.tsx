import { ListingGridSkeleton } from '@/components/listings/ListingGrid'

export default function MarketLoading() {
  return (
    <div className="flex gap-0 min-h-screen bg-gray-50">
      {/* Sidebar skeleton */}
      <aside className="hidden lg:block w-64 shrink-0 bg-white border-r border-gray-200 animate-pulse">
        <div className="p-4 space-y-4">
          {Array.from({ length: 6 }).map((_, i) => (
            <div key={i} className="h-10 bg-gray-200 rounded" />
          ))}
        </div>
      </aside>

      {/* Main skeleton */}
      <main className="flex-1 min-w-0 p-4 md:p-6">
        <div className="animate-pulse mb-6">
          <div className="h-4 bg-gray-200 rounded w-48 mb-2" />
          <div className="h-3 bg-gray-200 rounded w-32" />
        </div>
        <ListingGridSkeleton count={12} />
      </main>
    </div>
  )
}
