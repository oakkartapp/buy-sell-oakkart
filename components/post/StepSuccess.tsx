import Link from 'next/link'
import { CheckCircle, Clock, MessageCircle, LayoutDashboard, Plus, Eye } from 'lucide-react'

interface StepSuccessProps {
  listingId: string | null
  onReset: () => void
  isLive?: boolean
}

export default function StepSuccess({ listingId, onReset, isLive = false }: StepSuccessProps) {
  return (
    <div className="text-center py-8">
      <div className="w-20 h-20 bg-primary/10 rounded-full flex items-center justify-center mx-auto mb-6">
        <CheckCircle className="w-10 h-10 text-primary" />
      </div>

      {isLive ? (
        <>
          <h2 className="font-display font-bold text-2xl text-gray-900 mb-2">Ad Posted!</h2>
          <p className="text-gray-500 mb-8">
            Your ad is live and visible to buyers right now.
          </p>
        </>
      ) : (
        <>
          <h2 className="font-display font-bold text-2xl text-gray-900 mb-2">Ad Submitted!</h2>
          <p className="text-gray-500 mb-8">
            We&apos;ll review and publish within 2 hours.
            <br />
            You&apos;ll be notified once it&apos;s live.
          </p>
        </>
      )}

      <div className="bg-gray-50 rounded-2xl p-5 mb-8 text-left">
        <h3 className="font-semibold text-sm text-gray-700 mb-3">What happens next?</h3>
        {isLive ? (
          <div className="space-y-2">
            {[
              { icon: Eye, text: 'Buyers can see your ad on Oakkart right now' },
              { icon: MessageCircle, text: 'They\'ll contact you directly on WhatsApp' },
              { icon: CheckCircle, text: 'Mark it as sold once you find a buyer' },
            ].map((item, i) => (
              <div key={i} className="flex items-center gap-3">
                <div className="w-7 h-7 bg-primary/10 rounded-full flex items-center justify-center shrink-0">
                  <item.icon className="w-3.5 h-3.5 text-primary" />
                </div>
                <span className="text-sm text-gray-700">{item.text}</span>
              </div>
            ))}
          </div>
        ) : (
          <div className="space-y-2">
            {[
              { icon: Clock, text: 'Admin reviews your listing' },
              { icon: CheckCircle, text: 'Published within 2 hours' },
              { icon: MessageCircle, text: 'Buyers contact you on WhatsApp' },
            ].map((item, i) => (
              <div key={i} className="flex items-center gap-3">
                <div className="w-7 h-7 bg-primary/10 rounded-full flex items-center justify-center shrink-0">
                  <item.icon className="w-3.5 h-3.5 text-primary" />
                </div>
                <span className="text-sm text-gray-700">{item.text}</span>
              </div>
            ))}
          </div>
        )}
      </div>

      <div className="flex flex-col sm:flex-row gap-3">
        {isLive && listingId ? (
          <Link
            href={`/listing/${listingId}`}
            className="flex-1 bg-primary hover:bg-primary/90 text-white font-semibold py-3 rounded-xl flex items-center justify-center gap-2 transition-colors"
          >
            <Eye className="w-4 h-4" />
            View Your Ad →
          </Link>
        ) : (
          <Link
            href="/dashboard/listings"
            className="flex-1 bg-primary hover:bg-primary/90 text-white font-semibold py-3 rounded-xl flex items-center justify-center gap-2 transition-colors"
          >
            <LayoutDashboard className="w-4 h-4" />
            View My Ads
          </Link>
        )}
        <button
          type="button"
          onClick={onReset}
          className="flex-1 border border-gray-300 hover:bg-gray-50 text-gray-700 font-semibold py-3 rounded-xl flex items-center justify-center gap-2 transition-colors"
        >
          <Plus className="w-4 h-4" />
          Post Another
        </button>
      </div>

      {listingId && (
        <p className="text-xs text-gray-400 mt-4">Listing ID: {listingId}</p>
      )}
    </div>
  )
}
