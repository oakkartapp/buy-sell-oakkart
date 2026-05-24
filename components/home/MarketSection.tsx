import Link from 'next/link'
import {
  ArrowRight,
  Plus,
  LayoutGrid,
  Smartphone,
  Armchair,
  Car,
  BookOpen,
  Shirt,
  Wind,
  Dumbbell,
  Package,
  MapPin,
  CheckCircle,
  Heart,
  type LucideIcon,
} from 'lucide-react'
import ListingCard from '@/components/listings/ListingCard'
import type { ListingCardData } from '@/components/listings/ListingCard'

const CATEGORIES: { icon: LucideIcon; name: string; href: string }[] = [
  { icon: Smartphone, name: 'Mobiles', href: '/market/electronics-appliances' },
  { icon: Armchair, name: 'Furniture', href: '/market/furniture-home' },
  { icon: Car, name: 'Vehicles', href: '/market/vehicles' },
  { icon: BookOpen, name: 'Books', href: '/market/books-education' },
  { icon: Shirt, name: 'Fashion', href: '/market/fashion' },
  { icon: Wind, name: 'Appliances', href: '/market/electronics-appliances' },
  { icon: Dumbbell, name: 'Sports', href: '/market/sports-hobbies' },
  { icon: Package, name: 'Other', href: '/market' },
]

interface PlaceholderItem {
  id: number
  price: number
  title: string
  location: string
  category: string
  age: string
  isNew: boolean
  isNegotiable: boolean
  photoBg: string
  Icon: LucideIcon
  iconColor: string
}

const PLACEHOLDER_LISTINGS: PlaceholderItem[] = [
  {
    id: 1,
    price: 15000,
    title: '2 Seater Wooden Sofa Set — Good Condition',
    location: 'Andheri West',
    category: 'Furniture',
    age: '2d ago',
    isNew: false,
    isNegotiable: true,
    photoBg: 'from-amber-50 to-orange-100',
    Icon: Armchair,
    iconColor: 'text-amber-300',
  },
  {
    id: 2,
    price: 8500,
    title: 'iPhone 13 128GB — Scratches Free',
    location: 'Bandra',
    category: 'Mobiles',
    age: '5h ago',
    isNew: true,
    isNegotiable: false,
    photoBg: 'from-blue-50 to-indigo-100',
    Icon: Smartphone,
    iconColor: 'text-blue-300',
  },
  {
    id: 3,
    price: 2499,
    title: 'Wooden Study Table (lightly used)',
    location: 'Thane',
    category: 'Furniture',
    age: '1d ago',
    isNew: false,
    isNegotiable: true,
    photoBg: 'from-emerald-50 to-teal-100',
    Icon: Armchair,
    iconColor: 'text-emerald-300',
  },
  {
    id: 4,
    price: 45000,
    title: 'Honda Activa 2021 — 18,000 km Run',
    location: 'Dadar',
    category: 'Vehicles',
    age: '3d ago',
    isNew: false,
    isNegotiable: false,
    photoBg: 'from-slate-100 to-gray-200',
    Icon: Car,
    iconColor: 'text-slate-400',
  },
]

interface MarketSectionProps {
  listings: ListingCardData[]
}

export default function MarketSection({ listings }: MarketSectionProps) {
  return (
    <section id="market-section" className="bg-white py-10 md:py-14">
      <div className="container-page">

        {/* ── Section header ───────────────────────────────────────── */}
        <div className="flex items-start justify-between mb-2">
          <div className="flex items-center gap-3">
            <div className="w-[3px] h-8 bg-amber-500 rounded-full shrink-0" />
            <div>
              <div className="flex items-center gap-2 flex-wrap">
                <h2 className="font-bold text-xl text-gray-900">Oakkart Market</h2>
                <span className="bg-amber-50 text-amber-700 border border-amber-200 text-xs font-semibold px-2 py-0.5 rounded-full">
                  C2C
                </span>
              </div>
              <p className="text-sm text-gray-500 mt-0.5">Buy &amp; sell second-hand items locally</p>
            </div>
          </div>
          <Link
            href="/market"
            className="text-sm text-amber-600 font-semibold hover:underline flex items-center gap-1 whitespace-nowrap shrink-0 mt-1"
          >
            View All <ArrowRight className="w-4 h-4" />
          </Link>
        </div>

        {/* ── Category icons row ───────────────────────────────────── */}
        <div className="flex gap-6 overflow-x-auto scrollbar-hide py-5">
          {CATEGORIES.map((cat) => (
            <Link key={cat.name} href={cat.href} className="flex-shrink-0 group">
              <div className="flex flex-col items-center gap-2 min-w-fit">
                <div className="w-14 h-14 rounded-full bg-gray-100 border border-gray-300 group-hover:bg-amber-50 group-hover:border-amber-400 group-hover:scale-110 flex items-center justify-center transition-all duration-200">
                  <cat.icon className="w-6 h-6 text-gray-500 group-hover:text-amber-600 transition-colors duration-200" />
                </div>
                <span className="text-xs text-gray-600 group-hover:text-gray-900 font-medium whitespace-nowrap transition-colors">
                  {cat.name}
                </span>
              </div>
            </Link>
          ))}

          {/* View All */}
          <Link href="/market" className="flex-shrink-0 group">
            <div className="flex flex-col items-center gap-2 min-w-fit">
              <div className="w-14 h-14 rounded-full bg-primary/5 border border-primary/20 group-hover:bg-primary/10 group-hover:border-primary/40 group-hover:scale-110 flex items-center justify-center transition-all duration-200">
                <LayoutGrid className="w-6 h-6 text-primary" />
              </div>
              <span className="text-xs text-primary font-semibold whitespace-nowrap">View All</span>
            </div>
          </Link>
        </div>

        {/* ── Fresh listings subsection ─────────────────────────────── */}
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-base font-semibold text-gray-900">Fresh Listings in Mumbai</h3>
          <span className="text-xs text-gray-400 flex items-center gap-1">
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse inline-block" />
            Updated every hour
          </span>
        </div>

        {listings.length > 0 ? (
          <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
            {listings.slice(0, 4).map((listing) => (
              <ListingCard key={listing.id} listing={listing} />
            ))}
          </div>
        ) : (
          <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
            {PLACEHOLDER_LISTINGS.map((item) => (
              <div
                key={item.id}
                className="bg-white rounded-xl border border-gray-300 hover:border-gray-400 hover:shadow-md hover:-translate-y-0.5 transition-all duration-200 overflow-hidden cursor-pointer group"
              >
                {/* Photo area — 4:3 */}
                <div className="relative aspect-[4/3] overflow-hidden">
                  <div className={`absolute inset-0 bg-gradient-to-br ${item.photoBg} transition-all duration-300`} />

                  {/* NEW badge */}
                  {item.isNew && (
                    <div className="absolute top-2 left-2 bg-emerald-500 text-white text-[10px] font-bold px-2 py-0.5 rounded-full uppercase tracking-wide">
                      New
                    </div>
                  )}

                  {/* Category badge — only when not NEW */}
                  {!item.isNew && (
                    <div className="absolute top-2 left-2 bg-white/90 backdrop-blur-sm text-xs font-medium text-gray-700 px-2 py-0.5 rounded-full">
                      {item.category}
                    </div>
                  )}

                  {/* Heart button */}
                  <button className="absolute top-2 right-2 w-7 h-7 bg-white/90 backdrop-blur-sm rounded-full flex items-center justify-center hover:bg-white hover:text-red-500 transition-colors group/heart">
                    <Heart className="w-3.5 h-3.5 text-gray-500 group-hover/heart:text-red-400 transition-colors" />
                  </button>

                  {/* Category icon as placeholder visual */}
                  <div className="absolute inset-0 flex items-center justify-center">
                    <item.Icon className={`w-12 h-12 ${item.iconColor} group-hover:scale-110 transition-transform duration-300`} />
                  </div>
                </div>

                {/* Card content */}
                <div className="p-3">
                  {/* Price row */}
                  <div className="flex items-baseline gap-2 flex-wrap">
                    <p className="font-mono font-bold text-base text-gray-900">
                      ₹{item.price.toLocaleString('en-IN')}
                    </p>
                    {item.isNegotiable && (
                      <span className="text-[10px] font-semibold text-amber-600 bg-amber-50 border border-amber-200 px-1.5 py-0.5 rounded-full leading-none">
                        Negotiable
                      </span>
                    )}
                  </div>

                  {/* Title */}
                  <h3 className="font-medium text-sm text-gray-800 mt-0.5 line-clamp-2 leading-snug">
                    {item.title}
                  </h3>

                  {/* Location + age */}
                  <div className="flex items-center justify-between mt-2">
                    <p className="text-xs text-gray-500 flex items-center gap-0.5">
                      <MapPin className="w-3 h-3 shrink-0" />
                      {item.location}
                    </p>
                    <span className="text-xs text-gray-400">{item.age}</span>
                  </div>

                  {/* Verified seller */}
                  <div className="flex items-center gap-1 mt-2 pt-2 border-t border-gray-100">
                    <CheckCircle className="w-3.5 h-3.5 text-emerald-500 shrink-0" />
                    <span className="text-xs text-emerald-700 font-medium">Verified Seller</span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}

        {/* ── Section CTA ───────────────────────────────────────────── */}
        <div className="mt-8 text-center">
          {listings.length === 0 ? (
            <div className="flex flex-col sm:flex-row items-center justify-center gap-3">
              <Link
                href="/market"
                className="inline-flex items-center gap-2 border border-amber-300 text-amber-700 bg-white hover:bg-amber-50 font-semibold text-sm px-8 py-3 rounded-xl transition-all duration-200"
              >
                Browse Full Marketplace
                <ArrowRight className="w-4 h-4" />
              </Link>
              <Link
                href="/dashboard/post"
                className="inline-flex items-center gap-2 bg-primary hover:bg-primary/90 text-white font-semibold text-sm px-6 py-3 rounded-xl transition-all duration-200"
              >
                <Plus className="w-4 h-4" />
                Post a Listing Free
              </Link>
            </div>
          ) : (
            <Link
              href="/market"
              className="inline-flex items-center gap-2 border border-amber-300 text-amber-700 bg-white hover:bg-amber-50 font-semibold text-sm px-8 py-3 rounded-xl transition-all duration-200"
            >
              Browse Full Marketplace
              <ArrowRight className="w-4 h-4" />
            </Link>
          )}
        </div>

      </div>
    </section>
  )
}
