import Link from 'next/link'
import { CheckCircle, ArrowRight, ShieldCheck, MapPin, Package, Tag } from 'lucide-react'

const BENEFITS = [
  'List for free — no credit card needed',
  'Get inquiries directly on WhatsApp',
  'Reach 1000s of local buyers instantly',
  'Upgrade only when you need more reach',
]

const STATS = [
  {
    number: '500+',
    label: 'Verified Sellers',
    icon: ShieldCheck,
    color: 'text-primary bg-primary/5',
  },
  {
    number: '4',
    label: 'Cities Active',
    icon: MapPin,
    color: 'text-blue-600 bg-blue-50',
  },
  {
    number: '10K+',
    label: 'Active Listings',
    icon: Package,
    color: 'text-amber-600 bg-amber-50',
  },
  {
    number: '₹999',
    label: '10× less than JustDial',
    icon: Tag,
    color: 'text-teal-600 bg-teal-50',
  },
]

export default function SellerCTA() {
  return (
    <section className="bg-white border-t border-gray-100 py-12 md:py-16">
      <div className="container-page">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
          {/* Left — content */}
          <div>
            <span className="inline-block bg-primary/10 text-primary font-body font-medium text-sm px-3 py-1 rounded-full mb-4">
              FOR SELLERS &amp; BUSINESSES
            </span>
            <h2 className="font-display text-2xl md:text-3xl font-bold text-dark leading-tight">
              Grow your business<br />on Oakkart
            </h2>
            <p className="font-body text-muted mt-3 text-base leading-relaxed">
              Join 1,000+ sellers reaching local buyers in Mumbai. List for free — upgrade when
              you&apos;re ready for more.
            </p>

            <ul className="mt-5 space-y-2.5">
              {BENEFITS.map((item) => (
                <li key={item} className="flex items-center gap-2.5 font-body text-sm text-dark">
                  <CheckCircle className="w-4 h-4 text-primary shrink-0" />
                  {item}
                </li>
              ))}
            </ul>

            <div className="flex flex-col sm:flex-row gap-3 mt-7">
              <Link
                href="/register"
                className="bg-primary hover:bg-primary/90 text-white font-body font-semibold px-6 py-3 rounded-xl transition-colors flex items-center justify-center gap-2 text-sm"
              >
                Start Selling Free
                <ArrowRight className="w-4 h-4" />
              </Link>
              <Link
                href="/list-your-business"
                className="border border-gray-300 text-dark hover:bg-gray-50 font-body font-semibold px-6 py-3 rounded-xl transition-colors flex items-center justify-center gap-2 text-sm"
              >
                List Your Business
              </Link>
            </div>
          </div>

          {/* Right — feature highlight stat cards */}
          <div className="grid grid-cols-2 gap-4">
            {STATS.map((stat) => (
              <div
                key={stat.label}
                className="bg-gray-50 border border-gray-300 rounded-2xl p-5"
              >
                <div
                  className={`w-10 h-10 rounded-xl ${stat.color} flex items-center justify-center mb-3`}
                >
                  <stat.icon className="w-5 h-5" />
                </div>
                <div className="font-mono font-bold text-2xl text-dark">{stat.number}</div>
                <div className="font-body text-sm text-muted mt-1">{stat.label}</div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  )
}
