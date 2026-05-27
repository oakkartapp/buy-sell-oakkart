import { DollarSign } from 'lucide-react'

export default function AdminRevenuePage() {
  return (
    <div>
      <div className="mb-8">
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 bg-emerald-50 rounded-xl flex items-center justify-center">
            <DollarSign className="w-5 h-5 text-emerald-600" />
          </div>
          <div>
            <h1 className="font-display font-bold text-2xl text-gray-900">Revenue</h1>
            <p className="text-sm text-gray-500">Payments & subscription tracking</p>
          </div>
        </div>
      </div>

      <div className="bg-white rounded-2xl border border-dashed border-gray-300 py-20 text-center">
        <DollarSign className="w-12 h-12 text-gray-200 mx-auto mb-4" />
        <p className="font-display font-semibold text-gray-700">Coming in Phase 3</p>
        <p className="text-sm text-gray-400 mt-2 max-w-xs mx-auto">
          Subscription revenue, Razorpay transactions, MRR tracking, and payout history.
        </p>
      </div>
    </div>
  )
}
