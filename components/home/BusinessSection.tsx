import Link from 'next/link'
import {
  ArrowRight,
  LayoutGrid,
  Factory,
  Package,
  Layers,
  Settings,
  Box,
  UtensilsCrossed,
  Wrench,
  Globe,
  MapPin,
  CheckCircle,
  Star,
  type LucideIcon,
} from 'lucide-react'

const CATEGORIES: { icon: LucideIcon; name: string; href: string }[] = [
  { icon: Factory, name: 'Manufacturing', href: '/business/manufacturing-industrial' },
  { icon: Package, name: 'Wholesale', href: '/business/wholesale-distribution' },
  { icon: Layers, name: 'Textile', href: '/business/garments-textile' },
  { icon: Settings, name: 'Machinery', href: '/business/manufacturing-industrial' },
  { icon: Box, name: 'Packaging', href: '/business/wholesale-distribution' },
  { icon: UtensilsCrossed, name: 'Food & FMCG', href: '/business/food-beverage' },
  { icon: Wrench, name: 'Hardware', href: '/business/manufacturing-industrial' },
  { icon: Globe, name: 'Import/Export', href: '/business/import-export' },
]

interface Supplier {
  name: string
  initials: string
  imageBg: string
  imageAccent: string
  category: string
  location: string
  years: number
  verified: boolean
  rating: number
  reviews: number
  tags: string[]
  isTop?: boolean
  minOrder: string
}

const SUPPLIERS: Supplier[] = [
  {
    name: 'Royal Furniture Traders',
    initials: 'RF',
    imageBg: 'from-teal-50 via-teal-100 to-teal-50',
    imageAccent: 'text-teal-500',
    category: 'Furniture Manufacturer',
    location: 'Andheri, Mumbai',
    years: 12,
    verified: true,
    rating: 4.8,
    reviews: 124,
    tags: ['Sofa', 'Beds', 'Tables'],
    isTop: true,
    minOrder: '₹10,000',
  },
  {
    name: 'Tech Parts Wholesale',
    initials: 'TP',
    imageBg: 'from-indigo-50 via-indigo-100 to-indigo-50',
    imageAccent: 'text-indigo-500',
    category: 'Electronics Distributor',
    location: 'Dharavi, Mumbai',
    years: 8,
    verified: true,
    rating: 4.6,
    reviews: 89,
    tags: ['Mobiles', 'Laptops', 'Accessories'],
    minOrder: '₹5,000',
  },
  {
    name: 'AK Textile Mills',
    initials: 'AK',
    imageBg: 'from-amber-50 via-amber-100 to-amber-50',
    imageAccent: 'text-amber-500',
    category: 'Fabric Manufacturer',
    location: 'Bhiwandi, Mumbai',
    years: 15,
    verified: true,
    rating: 4.9,
    reviews: 203,
    tags: ['Cotton', 'Polyester', 'Silk'],
    minOrder: '₹2,500',
  },
  {
    name: 'Raj Steel & Iron Works',
    initials: 'RS',
    imageBg: 'from-slate-50 via-slate-100 to-slate-50',
    imageAccent: 'text-slate-500',
    category: 'Steel & Hardware Supplier',
    location: 'Kurla, Mumbai',
    years: 20,
    verified: true,
    rating: 4.7,
    reviews: 156,
    tags: ['Steel', 'Iron', 'Hardware'],
    minOrder: '₹8,000',
  },
]

export default function BusinessSection() {
  return (
    <section id="business-section" className="bg-white py-10 md:py-14">
      <div className="container-page">

        {/* ── Section header ───────────────────────────────────────── */}
        <div className="flex items-start justify-between mb-2">
          <div className="flex items-center gap-3">
            <div className="w-[3px] h-8 bg-teal-500 rounded-full shrink-0" />
            <div>
              <div className="flex items-center gap-2 flex-wrap">
                <h2 className="font-bold text-xl text-gray-900">Oakkart Business</h2>
                <span className="bg-teal-50 text-teal-700 border border-teal-200 text-xs font-semibold px-2 py-0.5 rounded-full">
                  B2B
                </span>
              </div>
              <p className="text-sm text-gray-500 mt-0.5">Source products from verified suppliers</p>
            </div>
          </div>
          <Link
            href="/business"
            className="text-sm text-teal-600 font-semibold hover:underline flex items-center gap-1 whitespace-nowrap shrink-0 mt-1"
          >
            View All <ArrowRight className="w-4 h-4" />
          </Link>
        </div>

        {/* ── Category icons row ───────────────────────────────────── */}
        <div className="flex gap-6 overflow-x-auto scrollbar-hide py-5">
          {CATEGORIES.map((cat) => (
            <Link key={cat.name} href={cat.href} className="flex-shrink-0 group">
              <div className="flex flex-col items-center gap-2 min-w-fit">
                <div className="w-14 h-14 rounded-full bg-gray-100 border border-gray-300 group-hover:bg-teal-50 group-hover:border-teal-400 group-hover:scale-110 flex items-center justify-center transition-all duration-200">
                  <cat.icon className="w-6 h-6 text-gray-500 group-hover:text-teal-600 transition-colors duration-200" />
                </div>
                <span className="text-xs text-gray-600 group-hover:text-gray-900 font-medium whitespace-nowrap transition-colors">
                  {cat.name}
                </span>
              </div>
            </Link>
          ))}

          {/* View All */}
          <Link href="/business" className="flex-shrink-0 group">
            <div className="flex flex-col items-center gap-2 min-w-fit">
              <div className="w-14 h-14 rounded-full bg-teal-600/5 border border-teal-200 group-hover:bg-teal-600/10 group-hover:border-teal-400 group-hover:scale-110 flex items-center justify-center transition-all duration-200">
                <LayoutGrid className="w-6 h-6 text-teal-600" />
              </div>
              <span className="text-xs text-teal-600 font-semibold whitespace-nowrap">View All</span>
            </div>
          </Link>
        </div>

        {/* ── Supplier cards ────────────────────────────────────────── */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
          {SUPPLIERS.map((supplier) => (
            <div
              key={supplier.name}
              className="bg-white rounded-xl border border-gray-300 hover:border-teal-400 hover:shadow-md hover:-translate-y-0.5 transition-all duration-200 overflow-hidden"
            >
              {/* ① Title + category + tags */}
              <div className="px-4 pt-4 pb-3">
                <div className="flex items-start justify-between gap-2 mb-1">
                  <h3 className="font-bold text-sm text-gray-900 leading-tight line-clamp-1 min-w-0">
                    {supplier.name}
                  </h3>
                  {supplier.verified && (
                    <div className="flex items-center gap-1 bg-teal-50 border border-teal-200 text-teal-700 text-[10px] font-semibold px-2 py-0.5 rounded-full whitespace-nowrap shrink-0">
                      <CheckCircle className="w-3 h-3" />
                      Verified
                    </div>
                  )}
                </div>

                <p className="text-xs text-gray-500 mb-2.5">{supplier.category}</p>

                <div className="flex gap-1.5 flex-wrap">
                  {supplier.tags.map((tag) => (
                    <span
                      key={tag}
                      className="text-xs bg-gray-50 text-gray-600 border border-gray-200 px-2 py-0.5 rounded-full"
                    >
                      {tag}
                    </span>
                  ))}
                </div>
              </div>

              {/* ② Product image placeholder — edge-to-edge */}
              <div
                className={`aspect-[16/9] bg-gradient-to-br ${supplier.imageBg} flex flex-col items-center justify-center relative overflow-hidden`}
              >
                {supplier.isTop && (
                  <span className="absolute top-2 left-2 text-[10px] font-bold bg-amber-400 text-white px-2 py-0.5 rounded-full leading-none z-10">
                    Top
                  </span>
                )}
                <span
                  className={`text-5xl font-black ${supplier.imageAccent} opacity-20 select-none leading-none`}
                >
                  {supplier.initials}
                </span>
                <span className={`text-[10px] font-semibold uppercase tracking-widest ${supplier.imageAccent} opacity-40 mt-2`}>
                  {supplier.category}
                </span>
                {/* Decorative bubbles */}
                <div className="absolute -top-5 -right-5 w-20 h-20 rounded-full bg-white/30" />
                <div className="absolute -bottom-4 -left-4 w-14 h-14 rounded-full bg-white/30" />
              </div>

              {/* ③ Min order + location (left) + rating (right) */}
              <div className="px-4 pt-3 pb-2 border-t border-gray-100">
                <p className="text-[11px] text-gray-500 mb-2">
                  Min. Order:{' '}
                  <span className="text-gray-900 font-semibold">{supplier.minOrder}</span>
                </p>
                <div className="flex items-center justify-between">
                  <p className="text-xs text-gray-500 flex items-center gap-1">
                    <MapPin className="w-3 h-3 shrink-0" />
                    {supplier.location} · {supplier.years}+ yrs
                  </p>
                  <div className="flex items-center gap-1 shrink-0">
                    <Star className="w-3.5 h-3.5 fill-amber-400 text-amber-400" />
                    <span className="text-sm font-bold text-gray-800">{supplier.rating}</span>
                    <span className="text-xs text-gray-400">({supplier.reviews})</span>
                  </div>
                </div>
              </div>

              {/* ④ Action buttons */}
              <div className="flex gap-2 px-4 pt-2 pb-4">
                <button className="flex-1 bg-teal-600 hover:bg-teal-700 text-white font-semibold text-xs py-2.5 rounded-lg transition-colors">
                  Contact Supplier
                </button>
                <button className="flex-1 border border-teal-300 text-teal-700 font-semibold text-xs py-2.5 rounded-lg hover:bg-teal-50 transition-colors">
                  Get Quote
                </button>
              </div>
            </div>
          ))}
        </div>

        {/* ── Post RFQ banner ───────────────────────────────────────── */}
        <div className="mt-6 bg-teal-50 border border-teal-200 rounded-2xl p-5 flex flex-col md:flex-row items-center justify-between gap-4">
          <div>
            <h3 className="font-bold text-gray-900 text-base">Need bulk quantities?</h3>
            <p className="text-sm text-gray-500 mt-1">
              Post your requirement — verified suppliers respond within 24 hours
            </p>
          </div>
          <Link
            href="/post-requirement"
            className="bg-teal-600 hover:bg-teal-700 text-white font-semibold px-6 py-3 rounded-xl transition-colors shrink-0 flex items-center gap-2 whitespace-nowrap"
          >
            Post Requirement
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>

        {/* ── Section CTA ───────────────────────────────────────────── */}
        <div className="mt-8 text-center">
          <Link
            href="/business"
            className="inline-flex items-center gap-2 border border-teal-300 text-teal-700 bg-white hover:bg-teal-50 font-semibold text-sm px-8 py-3 rounded-xl transition-all duration-200"
          >
            Explore Business Directory
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>

      </div>
    </section>
  )
}
