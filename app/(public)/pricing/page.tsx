import type { Metadata } from 'next'
import { Fragment } from 'react'
import Link from 'next/link'
import { CheckCircle, XCircle, Zap } from 'lucide-react'
import { PLANS, BOOST_PRICES, type BoostType } from '@/lib/constants/pricing'
import { cn } from '@/lib/utils/cn'

export const metadata: Metadata = {
  title: 'Pricing — Oakkart',
  description:
    'Simple, transparent pricing for sellers and service providers on Oakkart. Start free, upgrade when you\'re ready.',
}

const PLAN_FEATURES = [
  { label: 'Active listings',       free: '2',     basic: '15',     pro: 'Unlimited' },
  { label: 'Photos per listing',    free: '10',    basic: '10',     pro: '20'        },
  { label: 'Verified badge',        free: false,   basic: true,     pro: true        },
  { label: 'Lead alerts',           free: 'None',  basic: 'Email',  pro: 'WhatsApp'  },
  { label: 'Featured listings',     free: false,   basic: false,    pro: '1 free/mo' },
  { label: 'Profile analytics',     free: false,   basic: 'Basic',  pro: 'Full'      },
  { label: 'Support response',      free: '—',     basic: '48 hrs', pro: '24 hrs'    },
]

const FAQS = [
  {
    q: 'Can I cancel anytime?',
    a: 'Yes. Your plan stays active until it expires (1 year from payment). No automatic renewals — you choose to renew.',
  },
  {
    q: 'Is GST included in the price?',
    a: 'Prices shown are exclusive of GST. 18% GST will be added at checkout as required by Indian tax law.',
  },
  {
    q: 'What payment methods are accepted?',
    a: 'UPI, debit/credit cards, net banking, and wallets — all powered by Razorpay. Fully secure.',
  },
  {
    q: 'What happens when my plan expires?',
    a: 'Your profile reverts to Free tier. Your listings remain but will be capped at the Free limit. Renew anytime to restore access.',
  },
]

function PlanCell({ value }: { value: string | boolean }) {
  if (value === true) return <CheckCircle className="w-4 h-4 text-green-600 mx-auto" />
  if (value === false) return <XCircle className="w-4 h-4 text-gray-300 mx-auto" />
  return <span className="text-xs text-gray-700">{value}</span>
}

export default function PricingPage() {
  const plans = [
    { key: 'free' as const,  plan: PLANS.seller.free,  cta: 'Get Started Free', highlight: false },
    { key: 'basic' as const, plan: PLANS.seller.basic, cta: 'Upgrade to Basic',  highlight: false },
    { key: 'pro' as const,   plan: PLANS.seller.pro,   cta: 'Upgrade to Pro',    highlight: true  },
  ]

  return (
    <main className="bg-surface min-h-screen">
      {/* Hero */}
      <section className="py-14 px-4 text-center">
        <h1 className="font-display font-bold text-3xl sm:text-4xl text-dark mb-3">
          Simple, Honest Pricing
        </h1>
        <p className="text-gray-500 text-base max-w-md mx-auto">
          Start free. Upgrade when you&apos;re ready. No hidden fees, no auto-renewals.
        </p>
      </section>

      {/* Plan cards */}
      <section className="max-w-5xl mx-auto px-4 pb-16">
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-5">
          {plans.map(({ key, plan, cta, highlight }) => (
            <div
              key={key}
              className={cn(
                'bg-white rounded-2xl border p-6 flex flex-col relative',
                highlight ? 'border-primary shadow-lg shadow-primary/10' : 'border-gray-200'
              )}
            >
              {'badge' in plan && plan.badge && (
                <span className="absolute -top-3 left-1/2 -translate-x-1/2 bg-amber-400 text-white text-xs font-bold px-3 py-1 rounded-full whitespace-nowrap">
                  {plan.badge}
                </span>
              )}

              <div className="mb-5">
                <p className="font-display font-bold text-lg text-gray-900">{plan.name}</p>
                <p className="font-mono font-bold text-2xl text-primary mt-1">
                  {plan.price === 0 ? 'Free' : plan.priceDisplay}
                </p>
                {plan.price > 0 && (
                  <p className="text-xs text-gray-400 mt-0.5">per year</p>
                )}
              </div>

              <ul className="space-y-2.5 mb-6 flex-1">
                {plan.features.map((feat) => (
                  <li key={feat} className="flex items-start gap-2 text-sm text-gray-700">
                    <CheckCircle className="w-4 h-4 text-green-500 shrink-0 mt-0.5" />
                    {feat}
                  </li>
                ))}
              </ul>

              <Link
                href={key === 'free' ? '/register' : `/login?redirect=/dashboard/profile#subscription`}
                className={cn(
                  'block text-center font-bold text-sm py-3 rounded-xl transition-colors',
                  highlight
                    ? 'bg-primary hover:bg-primary/90 text-white'
                    : 'border-2 border-primary text-primary hover:bg-primary/5'
                )}
              >
                {cta}
              </Link>
            </div>
          ))}
        </div>

        {/* Feature comparison table — hidden on mobile, shown on md+ */}
        <div className="hidden md:block mt-12 bg-white rounded-2xl border border-gray-200 overflow-hidden">
          <div className="grid grid-cols-4 gap-0">
            <div className="p-4 bg-gray-50 border-b border-gray-200" />
            {['Free', 'Basic', 'Pro'].map((name) => (
              <div key={name} className="p-4 bg-gray-50 border-b border-gray-200 border-l text-center">
                <p className="font-semibold text-sm text-gray-900">{name}</p>
              </div>
            ))}
            {PLAN_FEATURES.map((feat, i) => (
              <Fragment key={i}>
                <div className="px-4 py-3 text-xs text-gray-600 border-b border-gray-100">
                  {feat.label}
                </div>
                <div className="px-4 py-3 border-b border-gray-100 border-l text-center">
                  <PlanCell value={feat.free} />
                </div>
                <div className="px-4 py-3 border-b border-gray-100 border-l text-center">
                  <PlanCell value={feat.basic} />
                </div>
                <div className="px-4 py-3 border-b border-gray-100 border-l text-center">
                  <PlanCell value={feat.pro} />
                </div>
              </Fragment>
            ))}
          </div>
        </div>
      </section>

      {/* Boost section */}
      <section className="bg-white border-t border-gray-200 py-14 px-4">
        <div className="max-w-3xl mx-auto">
          <div className="text-center mb-8">
            <div className="inline-flex items-center gap-2 bg-amber-50 text-amber-700 text-xs font-semibold px-3 py-1.5 rounded-full border border-amber-200 mb-4">
              <Zap className="w-3.5 h-3.5" />
              One-time boost
            </div>
            <h2 className="font-display font-bold text-2xl text-dark">
              Get more visibility — anytime
            </h2>
            <p className="text-gray-500 text-sm mt-2 max-w-sm mx-auto">
              Feature any listing at the top of search results. No subscription needed.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            {(Object.entries(BOOST_PRICES) as [BoostType, (typeof BOOST_PRICES)[BoostType]][]).map(
              ([key, boost]) => (
                <div
                  key={key}
                  className={cn(
                    'bg-white rounded-2xl border p-5 text-center relative',
                    'badge' in boost && boost.badge
                      ? 'border-primary shadow-md shadow-primary/10'
                      : 'border-gray-200'
                  )}
                >
                  {'badge' in boost && boost.badge && (
                    <span className="absolute -top-3 left-1/2 -translate-x-1/2 bg-primary text-white text-xs font-bold px-3 py-0.5 rounded-full">
                      {boost.badge}
                    </span>
                  )}
                  <p className="font-display font-bold text-lg text-gray-900">{boost.label}</p>
                  <p className="text-xs text-gray-500 mb-3">Featured for {boost.days} days</p>
                  <p className="font-mono font-bold text-2xl text-primary">{boost.priceDisplay}</p>
                  <Link
                    href="/login?redirect=/dashboard/listings"
                    className="mt-4 block text-center bg-primary hover:bg-primary/90 text-white font-semibold text-sm py-2.5 rounded-xl transition-colors"
                  >
                    Boost a Listing
                  </Link>
                </div>
              )
            )}
          </div>
          <p className="text-xs text-gray-400 text-center mt-4">
            Select a listing from your dashboard, then click Boost (₹99+)
          </p>
        </div>
      </section>

      {/* FAQ */}
      <section className="py-14 px-4 max-w-2xl mx-auto">
        <h2 className="font-display font-bold text-xl text-dark text-center mb-8">
          Frequently Asked Questions
        </h2>
        <div className="space-y-4">
          {FAQS.map((faq) => (
            <div key={faq.q} className="bg-white rounded-2xl border border-gray-200 p-5">
              <p className="font-semibold text-sm text-gray-900 mb-2">{faq.q}</p>
              <p className="text-sm text-gray-600">{faq.a}</p>
            </div>
          ))}
        </div>
      </section>
    </main>
  )
}
