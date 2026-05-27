export default function ProviderSkeleton() {
  return (
    <div className="bg-white border border-gray-200 rounded-xl p-4 animate-pulse">
      <div className="flex gap-4">
        <div className="w-24 h-[72px] rounded-xl bg-gray-200 shrink-0" />
        <div className="flex-1 space-y-2">
          <div className="flex items-start justify-between">
            <div className="h-5 bg-gray-200 rounded w-40" />
            <div className="h-5 bg-gray-200 rounded w-16" />
          </div>
          <div className="h-4 bg-gray-200 rounded w-28" />
          <div className="h-3 bg-gray-200 rounded w-36" />
          <div className="h-4 bg-gray-200 rounded w-24" />
          <div className="flex gap-2 mt-3">
            <div className="h-7 bg-gray-200 rounded-lg w-16" />
            <div className="h-7 bg-gray-200 rounded-lg w-20" />
            <div className="h-7 bg-gray-200 rounded-lg w-20" />
          </div>
        </div>
      </div>
    </div>
  )
}

export function ProviderSkeletonList({ count = 5 }: { count?: number }) {
  return (
    <div className="space-y-3">
      {Array.from({ length: count }).map((_, i) => (
        <ProviderSkeleton key={i} />
      ))}
    </div>
  )
}
