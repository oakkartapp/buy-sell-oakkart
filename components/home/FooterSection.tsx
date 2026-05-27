import Link from 'next/link'
import {
  Star,
  ArrowRight,
  ShoppingBag,
  Wrench,
  Building2,
  Facebook,
  Instagram,
  Twitter,
  Youtube,
} from 'lucide-react'
import type { ModuleSettings } from '@/lib/settings/getModuleSettings'

// ── Reviews ────────────────────────────────────────────────────────────────

const REVIEWS = [
  {
    text: 'Sold my old sofa within 2 days! The verified seller system makes buyers trust you instantly.',
    initials: 'RS',
    name: 'Rahul S.',
    role: 'Seller, Andheri Mumbai',
  },
  {
    text: 'Found a great electrician through Oakkart Services. Quick response on WhatsApp, fair pricing.',
    initials: 'PM',
    name: 'Priya M.',
    role: 'Buyer, Bandra Mumbai',
  },
  {
    text: 'Listed our wholesale furniture business and started getting bulk enquiries the same week.',
    initials: 'AK',
    name: 'Arjun K.',
    role: 'Business Owner, Dharavi Mumbai',
  },
]

// ── Blog posts ─────────────────────────────────────────────────────────────

const BLOGS = [
  {
    gradient: 'from-amber-400 to-orange-500',
    Icon: ShoppingBag,
    category: 'Selling Tips',
    title: 'How to Sell Your Used Furniture Fast in Mumbai',
    excerpt: '5 proven tips that help Mumbai sellers close deals within 48 hours using WhatsApp...',
    date: 'May 20, 2025',
    href: '/blog/sell-furniture-fast-mumbai',
  },
  {
    gradient: 'from-indigo-500 to-violet-600',
    Icon: Wrench,
    category: 'Home Services',
    title: 'How to Find Trusted AC Repair in Mumbai',
    excerpt: 'What to check before hiring any service professional and how to avoid scams...',
    date: 'May 15, 2025',
    href: '/blog/trusted-ac-repair-mumbai',
  },
  {
    gradient: 'from-teal-500 to-emerald-600',
    Icon: Building2,
    category: 'Business Growth',
    title: 'List Your Business on Oakkart — Free Guide',
    excerpt: 'Step by step guide to creating your business profile and getting your first enquiry...',
    date: 'May 10, 2025',
    href: '/blog/list-business-oakkart-guide',
  },
]

// ── Footer link columns ────────────────────────────────────────────────────

const FOOTER_COLS = [
  {
    heading: 'Oakkart Market',
    links: [
      { label: 'Electronics & Appliances', href: '/market/electronics-appliances' },
      { label: 'Furniture & Home', href: '/market/furniture-home' },
      { label: 'Vehicles & Bikes', href: '/market/vehicles' },
      { label: 'Books & Education', href: '/market/books-education' },
      { label: 'Fashion & Clothing', href: '/market/fashion' },
      { label: 'Sports & Hobbies', href: '/market/sports-hobbies' },
      { label: 'View all →', href: '/market', accent: true },
    ],
  },
  {
    heading: 'Oakkart Services',
    links: [
      { label: 'AC Repair & Service', href: '/services/ac-repair' },
      { label: 'Home & Movers', href: '/services/packers-movers' },
      { label: 'Beauty & Wellness', href: '/services/beauty-wellness' },
      { label: 'Education & Tutoring', href: '/services/education-tutoring' },
      { label: 'Repairs & Contractors', href: '/services/home-services' },
      { label: 'Professional Services', href: '/services' },
      { label: 'View all →', href: '/services', accent: true },
    ],
  },
  {
    heading: 'Oakkart Business',
    links: [
      { label: 'Manufacturing', href: '/business/manufacturing-industrial' },
      { label: 'Wholesale & Distribution', href: '/business/wholesale-distribution' },
      { label: 'Import / Export', href: '/business/import-export' },
      { label: 'Textile & Garments', href: '/business/garments-textile' },
      { label: 'Food & Beverage', href: '/business/food-beverage' },
      { label: 'Machinery & Equipment', href: '/business/manufacturing-industrial' },
      { label: 'View all →', href: '/business', accent: true },
    ],
  },
]

const COMPANY_LINKS = [
  { label: 'About Oakkart', href: '/about' },
  { label: 'Contact Us', href: '/contact' },
  { label: 'Advertise', href: '/advertise' },
  { label: 'Safety Tips', href: '/safety' },
  { label: 'List Your Business', href: '/list-your-business' },
]

const CITY_LINKS = [
  { label: 'Oakkart Mumbai', href: '/mumbai' },
  { label: 'Oakkart Pune', href: '/pune' },
  { label: 'Oakkart Delhi', href: '/delhi' },
  { label: 'Oakkart Bangalore', href: '/bangalore' },
]

const SOCIAL = [
  { Icon: Facebook, href: '#', label: 'Facebook' },
  { Icon: Instagram, href: '#', label: 'Instagram' },
  { Icon: Twitter, href: '#', label: 'Twitter' },
  { Icon: Youtube, href: '#', label: 'Youtube' },
]

const LEGAL_LINKS = [
  { label: 'Privacy Policy', href: '/privacy' },
  { label: 'Terms of Service', href: '/terms' },
  { label: 'Refund Policy', href: '/refund' },
]

// ── Component ──────────────────────────────────────────────────────────────

interface FooterSectionProps {
  modules?: ModuleSettings
}

export default function FooterSection({ modules }: FooterSectionProps) {
  const visibleFooterCols = FOOTER_COLS.filter((col) => {
    if (col.heading === 'Oakkart Business') return modules?.business !== false
    return true
  })

  const visibleCompanyLinks = COMPANY_LINKS.filter((link) => {
    if (link.href === '/list-your-business') return modules?.business !== false
    return true
  })
  return (
    <>
      {/* ── SECTION 1: Reviews ─────────────────────────────────────────── */}
      <section style={{ backgroundColor: '#F8F9FA' }} className="py-10">
        <div className="container-page">
          <h2 className="text-xl font-bold text-gray-900 text-center mb-2">
            What our community says
          </h2>
          <p className="text-sm text-gray-500 text-center mb-8">
            31,000+ members trust Oakkart
          </p>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {REVIEWS.map((r) => (
              <div
                key={r.name}
                className="bg-white rounded-2xl p-5 border border-gray-200 hover:shadow-md transition-shadow"
              >
                {/* Stars */}
                <div className="flex gap-0.5 mb-3">
                  {[1, 2, 3, 4, 5].map((s) => (
                    <Star key={s} className="w-4 h-4 text-amber-400 fill-amber-400" />
                  ))}
                </div>

                <p className="text-sm text-gray-700 leading-relaxed mb-4">
                  &ldquo;{r.text}&rdquo;
                </p>

                <div className="flex items-center gap-3">
                  <div className="w-9 h-9 rounded-full bg-gray-200 flex items-center justify-center font-bold text-sm text-gray-600 shrink-0">
                    {r.initials}
                  </div>
                  <div>
                    <p className="font-semibold text-sm text-gray-900">{r.name}</p>
                    <p className="text-xs text-gray-500">{r.role}</p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── SECTION 2: Blog ────────────────────────────────────────────── */}
      <section className="bg-white py-10">
        <div className="container-page">
          <h2 className="text-xl font-bold text-gray-900 mb-2">From the Oakkart Blog</h2>
          <p className="text-sm text-gray-500 mb-8">
            Tips for buying, selling and growing locally
          </p>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {BLOGS.map((post) => (
              <Link
                key={post.title}
                href={post.href}
                className="bg-white rounded-2xl border border-gray-200 overflow-hidden hover:shadow-md hover:-translate-y-0.5 transition-all duration-200 cursor-pointer block"
              >
                {/* Thumbnail */}
                <div
                  className={`aspect-[16/9] bg-gradient-to-br ${post.gradient} flex items-center justify-center relative`}
                >
                  <post.Icon className="w-12 h-12 text-white/40" />
                  <div className="absolute bottom-3 left-3">
                    <span className="bg-white/90 text-xs font-semibold text-gray-700 px-2 py-1 rounded-full">
                      {post.category}
                    </span>
                  </div>
                </div>

                <div className="p-4">
                  <h3 className="font-semibold text-sm text-gray-900 line-clamp-2 leading-snug mb-2">
                    {post.title}
                  </h3>
                  <p className="text-xs text-gray-500 line-clamp-2 leading-relaxed mb-3">
                    {post.excerpt}
                  </p>
                  <div className="flex items-center justify-between">
                    <span className="text-xs text-gray-400">{post.date}</span>
                    <span className="text-xs text-teal-600 font-medium flex items-center gap-1">
                      Read more <ArrowRight className="w-3 h-3" />
                    </span>
                  </div>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* ── SECTION 3: Main footer ─────────────────────────────────────── */}
      <footer style={{ backgroundColor: '#111827' }} className="pt-12 pb-6">
        <div className="container-page">

          {/* Top row — 5 columns */}
          <div className="grid grid-cols-2 md:grid-cols-5 gap-8 pb-6">

            {/* Col 1 — Brand */}
            <div className="col-span-2 md:col-span-1">
              <div className="flex items-center gap-2 mb-3">
                <div className="w-8 h-8 bg-teal-500 rounded-lg flex items-center justify-center shrink-0">
                  <span className="text-white font-black text-sm">O</span>
                </div>
                <span className="text-white font-bold text-lg">Oakkart</span>
              </div>
              <p className="text-sm text-gray-400 max-w-[180px] leading-relaxed">
                Buy. Sell. Hire. Trade. Locally.
              </p>
              <div className="flex items-center gap-3 mt-4">
                {SOCIAL.map(({ Icon, href, label }) => (
                  <a
                    key={label}
                    href={href}
                    aria-label={label}
                    className="text-gray-600 hover:text-white transition-colors"
                  >
                    <Icon className="w-4 h-4" />
                  </a>
                ))}
              </div>
            </div>

            {/* Cols 2–4 — Link columns (business filtered by modules) */}
            {visibleFooterCols.map((col) => (
              <div key={col.heading}>
                <p className="text-white font-semibold text-sm mb-3">{col.heading}</p>
                <ul className="space-y-2">
                  {col.links.map((link) => (
                    <li key={link.label}>
                      <Link
                        href={link.href}
                        className={`text-sm transition-colors ${
                          link.accent
                            ? 'text-teal-400 hover:text-teal-300'
                            : 'text-gray-400 hover:text-white'
                        }`}
                      >
                        {link.label}
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
            ))}

            {/* Col 5 — Company + Cities */}
            <div>
              <p className="text-white font-semibold text-sm mb-3">Company</p>
              <ul className="space-y-2">
                {visibleCompanyLinks.map((link) => (
                  <li key={link.label}>
                    <Link
                      href={link.href}
                      className="text-sm text-gray-400 hover:text-white transition-colors"
                    >
                      {link.label}
                    </Link>
                  </li>
                ))}
              </ul>

              <p className="text-white font-semibold text-sm mt-6 mb-3">Cities</p>
              <ul className="space-y-2">
                {CITY_LINKS.map((link) => (
                  <li key={link.label}>
                    <Link
                      href={link.href}
                      className="text-sm text-gray-400 hover:text-white transition-colors"
                    >
                      {link.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          </div>

          {/* Divider */}
          <div className="border-t border-gray-800 my-6" />

          {/* Bottom row */}
          <div className="flex flex-col sm:flex-row items-center justify-between gap-3">
            <p className="text-xs text-gray-500">
              &copy; 2025 Oakkart. All rights reserved.
            </p>
            <div className="flex items-center gap-4">
              {LEGAL_LINKS.map((link, i) => (
                <span key={link.label} className="flex items-center gap-4">
                  <Link
                    href={link.href}
                    className="text-xs text-gray-500 hover:text-gray-300 transition-colors"
                  >
                    {link.label}
                  </Link>
                  {i < LEGAL_LINKS.length - 1 && (
                    <span className="text-gray-700">·</span>
                  )}
                </span>
              ))}
            </div>
          </div>

        </div>
      </footer>
    </>
  )
}
