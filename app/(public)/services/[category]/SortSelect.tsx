'use client'

import { useRouter } from 'next/navigation'

const SORT_OPTIONS = [
  { label: 'Most Relevant', value: 'relevant' },
  { label: 'Top Rated', value: 'rated' },
  { label: 'Price: Low to High', value: 'price_low' },
  { label: 'Fastest Response', value: 'fastest' },
]

export default function SortSelect({
  currentSort,
  sortUrls,
}: {
  currentSort: string
  sortUrls: Record<string, string>
}) {
  const router = useRouter()
  return (
    <select
      value={currentSort}
      onChange={(e) => {
        const url = sortUrls[e.target.value]
        if (url) router.push(url)
      }}
      className="border border-gray-200 rounded-lg px-3 py-1.5 text-sm text-gray-700 focus:outline-none focus:border-indigo-500 bg-white"
    >
      {SORT_OPTIONS.map((o) => (
        <option key={o.value} value={o.value}>
          {o.label}
        </option>
      ))}
    </select>
  )
}
