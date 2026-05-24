import Link from 'next/link'
import {
  ArrowRight,
  LayoutGrid,
  Wind,
  Droplets,
  Zap,
  Truck,
  Sparkles,
  Hammer,
  Scissors,
  GraduationCap,
  Heart,
  Activity,
  Home,
  Package,
  Monitor,
  BookOpen,
  type LucideIcon,
} from 'lucide-react'

const CATEGORIES: { icon: LucideIcon; name: string; href: string }[] = [
  { icon: Wind, name: 'AC Repair', href: '/services/ac-repair' },
  { icon: Droplets, name: 'Plumber', href: '/services/plumber' },
  { icon: Zap, name: 'Electrician', href: '/services/electrician' },
  { icon: Truck, name: 'Packers', href: '/services/packers-movers' },
  { icon: Sparkles, name: 'Cleaning', href: '/services/cleaning' },
  { icon: Hammer, name: 'Carpenter', href: '/services/carpenter' },
  { icon: Scissors, name: 'Salon', href: '/services/salon' },
  { icon: GraduationCap, name: 'Tutor', href: '/services/tutor' },
]

interface ServiceItem {
  name: string
  icon: LucideIcon
  href: string
  from: string
}

interface ServiceGroup {
  title: string
  viewHref: string
  services: ServiceItem[]
}

const SERVICE_GROUPS: ServiceGroup[] = [
  {
    title: 'Repairs & Home',
    viewHref: '/services/home-services',
    services: [
      { name: 'AC Service', icon: Wind, href: '/services/ac-repair', from: '₹299' },
      { name: 'Electrician', icon: Zap, href: '/services/electrician', from: '₹199' },
      { name: 'Plumber', icon: Droplets, href: '/services/plumber', from: '₹149' },
    ],
  },
  {
    title: 'Beauty & Wellness',
    viewHref: '/services/beauty-wellness',
    services: [
      { name: 'Salon at Home', icon: Scissors, href: '/services/salon', from: '₹349' },
      { name: 'Spa & Massage', icon: Heart, href: '/services/spa', from: '₹499' },
      { name: 'Yoga & Fitness', icon: Activity, href: '/services/yoga', from: '₹249' },
    ],
  },
  {
    title: 'Move & Relocate',
    viewHref: '/services/move-relocate',
    services: [
      { name: 'Packers & Movers', icon: Truck, href: '/services/packers-movers', from: '₹2,999' },
      { name: 'House Shifting', icon: Home, href: '/services/house-shifting', from: '₹1,499' },
      { name: 'Storage', icon: Package, href: '/services/storage', from: '₹599/mo' },
    ],
  },
  {
    title: 'Education',
    viewHref: '/services/education-tutoring',
    services: [
      { name: 'Home Tutor', icon: GraduationCap, href: '/services/tutor', from: '₹399/hr' },
      { name: 'JEE / NEET', icon: BookOpen, href: '/services/jee-neet', from: '₹699/hr' },
      { name: 'Computer Classes', icon: Monitor, href: '/services/computer', from: '₹299/hr' },
    ],
  },
]

function ServiceGroupCard({ group }: { group: ServiceGroup }) {
  return (
    <div className="bg-white rounded-xl border border-gray-300 overflow-hidden hover:shadow-md transition-all duration-200">
      {/* Card header — title left, See all right */}
      <div className="flex items-center justify-between px-4 py-3 border-b border-gray-200">
        <h3 className="font-bold text-sm text-gray-900">{group.title}</h3>
        <Link
          href={group.viewHref}
          className="text-xs text-indigo-600 font-semibold hover:underline flex items-center gap-1"
        >
          See all <ArrowRight className="w-3 h-3" />
        </Link>
      </div>

      {/* Service items — 3:2 thumbnail, compact cells */}
      <div className="grid grid-cols-3 divide-x divide-gray-200">
        {group.services.map((svc) => (
          <Link
            key={svc.name}
            href={svc.href}
            className="flex flex-col items-center px-2.5 pt-3 pb-2.5 hover:bg-gray-50 transition-colors group"
          >
            <div className="w-full aspect-[3/2] rounded-lg bg-gradient-to-br from-indigo-50 to-slate-100 flex items-center justify-center mb-2 group-hover:from-indigo-100 group-hover:to-indigo-50 transition-all overflow-hidden">
              <svc.icon className="w-9 h-9 text-indigo-400 group-hover:text-indigo-600 transition-colors duration-200" />
            </div>
            <span className="text-xs text-gray-800 font-medium text-center leading-tight">
              {svc.name}
            </span>
            <span className="text-[10px] text-gray-400 mt-0.5 font-normal">
              from {svc.from}
            </span>
          </Link>
        ))}
      </div>
    </div>
  )
}

export default function ServicesSection() {
  return (
    <section id="services-section" style={{ backgroundColor: '#F8F9FA' }} className="py-10 md:py-14">
      <div className="container-page">

        {/* ── Section header ───────────────────────────────────────── */}
        <div className="flex items-start justify-between mb-2">
          <div className="flex items-center gap-3">
            <div className="w-[3px] h-8 bg-indigo-500 rounded-full shrink-0" />
            <div>
              <div className="flex items-center gap-2 flex-wrap">
                <h2 className="font-bold text-xl text-gray-900">Oakkart Services</h2>
                <span className="bg-indigo-50 text-indigo-700 border border-indigo-200 text-xs font-semibold px-2 py-0.5 rounded-full">
                  B2C
                </span>
              </div>
              <p className="text-sm text-gray-500 mt-0.5">Hire trusted local professionals</p>
            </div>
          </div>
          <Link
            href="/services"
            className="text-sm text-indigo-600 font-semibold hover:underline flex items-center gap-1 whitespace-nowrap shrink-0 mt-1"
          >
            View All <ArrowRight className="w-4 h-4" />
          </Link>
        </div>

        {/* ── Category icons row ───────────────────────────────────── */}
        <div className="flex gap-6 overflow-x-auto scrollbar-hide py-5">
          {CATEGORIES.map((cat) => (
            <Link key={cat.name} href={cat.href} className="flex-shrink-0 group">
              <div className="flex flex-col items-center gap-2 min-w-fit">
                <div className="w-14 h-14 rounded-full bg-gray-100 border border-gray-300 group-hover:bg-indigo-50 group-hover:border-indigo-400 group-hover:scale-110 flex items-center justify-center transition-all duration-200">
                  <cat.icon className="w-6 h-6 text-gray-500 group-hover:text-indigo-600 transition-colors duration-200" />
                </div>
                <span className="text-xs text-gray-600 group-hover:text-gray-900 font-medium whitespace-nowrap transition-colors">
                  {cat.name}
                </span>
              </div>
            </Link>
          ))}

          {/* View All */}
          <Link href="/services" className="flex-shrink-0 group">
            <div className="flex flex-col items-center gap-2 min-w-fit">
              <div className="w-14 h-14 rounded-full bg-indigo-600/5 border border-indigo-200 group-hover:bg-indigo-600/10 group-hover:border-indigo-400 group-hover:scale-110 flex items-center justify-center transition-all duration-200">
                <LayoutGrid className="w-6 h-6 text-indigo-600" />
              </div>
              <span className="text-xs text-indigo-600 font-semibold whitespace-nowrap">View All</span>
            </div>
          </Link>
        </div>

        {/* ── Service group cards — 2×2 ─────────────────────────────── */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {SERVICE_GROUPS.map((group) => (
            <ServiceGroupCard key={group.title} group={group} />
          ))}
        </div>

        {/* ── Section CTA ───────────────────────────────────────────── */}
        <div className="mt-8 text-center">
          <Link
            href="/services"
            className="inline-flex items-center gap-2 border border-indigo-300 text-indigo-700 bg-white hover:bg-indigo-50 font-semibold text-sm px-8 py-3 rounded-xl transition-all duration-200"
          >
            Find Services Near You
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>

      </div>
    </section>
  )
}
