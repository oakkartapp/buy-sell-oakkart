import Link from 'next/link'
import { ArrowRight, CheckCircle } from 'lucide-react'

const FEATURES = [
  'Unlimited listings (free: 2 only)',
  'Verified Seller badge',
  'Lead alerts on WhatsApp',
  '10× cheaper than JustDial',
]

export default function UpgradePrompt() {
  return (
    <div className="bg-gradient-to-r from-primary/5 via-accent/5 to-primary/5 border border-primary/20 rounded-2xl p-6">
      <div className="flex flex-col md:flex-row items-start md:items-center gap-4">
        <div className="flex-1">
          <p className="font-display font-bold text-base text-gray-900 mb-1">
            ⭐ Upgrade to Pro — ₹1,999/year
          </p>
          <ul className="space-y-1">
            {FEATURES.map((item) => (
              <li key={item} className="flex items-center gap-2 text-xs text-gray-600">
                <CheckCircle className="w-3.5 h-3.5 text-primary shrink-0" />
                {item}
              </li>
            ))}
          </ul>
        </div>
        <Link
          href="/dashboard/profile#subscription"
          className="bg-primary hover:bg-primary/90 text-white font-bold px-6 py-3 rounded-xl transition-colors whitespace-nowrap flex items-center gap-2"
        >
          <ArrowRight className="w-4 h-4" />
          Upgrade Now
        </Link>
      </div>
    </div>
  )
}
