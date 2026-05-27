import Link from 'next/link'
import {
  ShieldCheck,
  ShoppingBag,
  Tag,
  AlertTriangle,
  Flag,
  type LucideIcon,
} from 'lucide-react'

export const metadata = {
  title: 'Safety Tips | Buy & Sell Safely — Oakkart',
  description:
    'How to stay safe when buying and selling on Oakkart. Fraud prevention tips for buyers and sellers in Mumbai.',
  alternates: { canonical: 'https://oakkart.com/safety-tips' },
}

const BUYER_TIPS = [
  'Always meet in person in a public place',
  'Inspect the item thoroughly before paying',
  'Never pay in advance to strangers',
  'Use cash or UPI only after inspection',
  'Bring someone for high-value purchases',
  'Look for verified seller badges',
]

const SELLER_TIPS = [
  'Never share your OTP with anyone',
  'Meet buyers in a safe public place',
  "Don't accept cheque or DD payments",
  'Block and report suspicious buyers',
]

const WARNING_SIGNS = [
  'Price far below market value',
  'Seller or buyer refuses to meet in person',
  'Requests advance payment before meeting',
  'Photos look professional or stock-like',
  'Urgency or emotional pressure tactics',
]

const WHAT_WE_DO = [
  'Phone OTP verification for all users',
  'Manual listing approval before going live',
  'Automatic fraud keyword detection',
  'Auto-hide listings with 3+ complaints',
  'Community-backed trust verification',
  'Admin fraud review queue',
]

type CardColor = 'green' | 'blue' | 'amber' | 'primary'

interface InfoCardProps {
  icon: LucideIcon
  title: string
  items: string[]
  color: CardColor
  itemIcon?: string
}

const COLOR_MAP: Record<
  CardColor,
  { card: string; icon: string; iconBg: string; heading: string; item: string }
> = {
  green: {
    card: 'bg-green-50 border-green-200',
    icon: 'text-green-600',
    iconBg: 'bg-green-100',
    heading: 'text-green-900',
    item: 'text-green-800',
  },
  blue: {
    card: 'bg-blue-50 border-blue-200',
    icon: 'text-blue-600',
    iconBg: 'bg-blue-100',
    heading: 'text-blue-900',
    item: 'text-blue-800',
  },
  amber: {
    card: 'bg-amber-50 border-amber-200',
    icon: 'text-amber-600',
    iconBg: 'bg-amber-100',
    heading: 'text-amber-900',
    item: 'text-amber-800',
  },
  primary: {
    card: 'bg-primary/5 border-primary/20',
    icon: 'text-primary',
    iconBg: 'bg-primary/10',
    heading: 'text-gray-900',
    item: 'text-gray-700',
  },
}

function InfoCard({ icon: Icon, title, items, color, itemIcon }: InfoCardProps) {
  const c = COLOR_MAP[color]
  return (
    <div className={`border rounded-2xl p-6 ${c.card}`}>
      <div className="flex items-center gap-3 mb-4">
        <div className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 ${c.iconBg}`}>
          <Icon className={`w-5 h-5 ${c.icon}`} />
        </div>
        <h2 className={`font-display font-semibold text-lg ${c.heading}`}>{title}</h2>
      </div>
      <ul className="space-y-2.5">
        {items.map((item) => (
          <li key={item} className={`flex items-start gap-2 text-sm ${c.item}`}>
            <span className="shrink-0 mt-0.5">{itemIcon ?? '✓'}</span>
            {item}
          </li>
        ))}
      </ul>
    </div>
  )
}

export default function SafetyTipsPage() {
  return (
    <main className="max-w-3xl mx-auto px-4 sm:px-6 py-12">
      {/* Hero */}
      <div className="text-center mb-12">
        <div className="w-16 h-16 bg-primary/10 rounded-2xl flex items-center justify-center mx-auto mb-4">
          <ShieldCheck className="w-8 h-8 text-primary" />
        </div>
        <h1 className="font-display font-bold text-3xl text-gray-900 mb-3">
          Buy and Sell Safely on Oakkart
        </h1>
        <p className="text-gray-600 max-w-lg mx-auto">
          We work hard to keep Oakkart safe. Here is how you can protect yourself.
        </p>
      </div>

      {/* Info cards */}
      <div className="space-y-6">
        <InfoCard icon={ShoppingBag} title="For Buyers" items={BUYER_TIPS} color="green" />
        <InfoCard icon={Tag} title="For Sellers" items={SELLER_TIPS} color="blue" />
        <InfoCard
          icon={AlertTriangle}
          title="Warning Signs of Fraud"
          items={WARNING_SIGNS}
          color="amber"
          itemIcon="⚠️"
        />
        <InfoCard
          icon={ShieldCheck}
          title="How Oakkart Protects You"
          items={WHAT_WE_DO}
          color="primary"
          itemIcon="✅"
        />
      </div>

      {/* Report CTA */}
      <div className="mt-10 text-center bg-red-50 border border-red-200 rounded-2xl p-6">
        <AlertTriangle className="w-8 h-8 text-red-500 mx-auto mb-3" />
        <h2 className="font-display font-bold text-lg text-gray-900 mb-2">
          Seen something suspicious?
        </h2>
        <p className="text-sm text-gray-600 mb-4">
          Report any listing that seems fraudulent. Our team reviews reports within 24 hours.
        </p>
        <Link
          href="/market"
          className="inline-flex items-center gap-2 bg-red-600 hover:bg-red-700 text-white font-semibold px-6 py-3 rounded-xl transition-colors"
        >
          <Flag className="w-4 h-4" />
          Report a Listing
        </Link>
      </div>
    </main>
  )
}
