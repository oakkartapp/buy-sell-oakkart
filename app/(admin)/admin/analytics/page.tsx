import { BarChart3 } from 'lucide-react'

export default function AdminAnalyticsPage() {
  return (
    <div>
      <div className="mb-8">
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 bg-indigo-50 rounded-xl flex items-center justify-center">
            <BarChart3 className="w-5 h-5 text-indigo-600" />
          </div>
          <div>
            <h1 className="font-display font-bold text-2xl text-gray-900">Analytics</h1>
            <p className="text-sm text-gray-500">Growth & engagement metrics</p>
          </div>
        </div>
      </div>

      <div className="bg-white rounded-2xl border border-dashed border-gray-300 py-20 text-center">
        <BarChart3 className="w-12 h-12 text-gray-200 mx-auto mb-4" />
        <p className="font-display font-semibold text-gray-700">Coming in Phase 3</p>
        <p className="text-sm text-gray-400 mt-2 max-w-xs mx-auto">
          User growth charts, listing activity, city-wise heatmaps, and engagement metrics.
        </p>
      </div>
    </div>
  )
}
