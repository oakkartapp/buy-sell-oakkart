'use client'

import { useState } from 'react'
import Link from 'next/link'
import {
  MapPin,
  ChevronDown,
  Search,
  ShoppingBag,
  Wrench,
  Building2,
  ArrowRight,
  Plus,
  type LucideIcon,
} from 'lucide-react'
import type { ModuleSettings } from '@/lib/settings/getModuleSettings'

const CITIES = ['Mumbai', 'Delhi', 'Bangalore', 'Pune', 'Hyderabad', 'Chennai', 'Kolkata', 'Ahmedabad']

const TRENDING = ['AC Repair', 'Used Sofa', 'iPhone', 'Packers & Movers', 'Electrician', 'Wholesale Fabric']

type CardId = 'market' | 'services' | 'business' | 'post'

interface CardDef {
  id: CardId
  href: string
  label: string
  title: string
  subtitle: string
  description: string
  bg: string
  Icon: LucideIcon
  cta: string
  ctaColor: string
}

const CARDS: CardDef[] = [
  {
    id: 'market',
    href: '/market',
    label: 'C2C MARKETPLACE',
    title: 'Market',
    subtitle: 'Buy & sell locally',
    description: 'Buy & sell second-hand goods, electronics, furniture and more from verified local sellers.',
    bg: 'linear-gradient(135deg, #f59e0b 0%, #f97316 100%)',
    Icon: ShoppingBag,
    cta: 'Browse Listings',
    ctaColor: '#b45309',
  },
  {
    id: 'services',
    href: '/services',
    label: 'B2C SERVICES',
    title: 'Services',
    subtitle: 'Hire professionals',
    description: 'Book AC repair, electricians, plumbers, salons and 50+ home services near you.',
    bg: 'linear-gradient(135deg, #6366f1 0%, #7c3aed 100%)',
    Icon: Wrench,
    cta: 'Find Professionals',
    ctaColor: '#4338ca',
  },
  {
    id: 'business',
    href: '/business',
    label: 'B2B TRADE',
    title: 'Business',
    subtitle: 'Source & trade',
    description: 'Connect with verified wholesale suppliers, manufacturers and importers in Mumbai.',
    bg: 'linear-gradient(135deg, #14b8a6 0%, #059669 100%)',
    Icon: Building2,
    cta: 'Explore Suppliers',
    ctaColor: '#0f766e',
  },
  {
    id: 'post',
    href: '/dashboard/post',
    label: 'FREE LISTING',
    title: 'Post Free',
    subtitle: 'No credit card needed',
    description: 'List your items or services for free and reach thousands of local buyers instantly.',
    bg: 'linear-gradient(135deg, #1A6B3C 0%, #2d8a54 100%)',
    Icon: Plus,
    cta: 'Start Listing',
    ctaColor: '#1A6B3C',
  },
]

const BANNER_BG = 'linear-gradient(135deg, #1A6B3C 0%, #2d8a54 50%, #0f4a28 100%)'

interface HeroBannerProps {
  modules?: ModuleSettings
}

export default function HeroBanner({ modules }: HeroBannerProps) {
  const [city, setCity] = useState('Mumbai')
  const [cityOpen, setCityOpen] = useState(false)
  const [query, setQuery] = useState('')
  const [hovered, setHovered] = useState<CardId | null>(null)

  const visibleCards = CARDS.filter((card) => {
    if (card.id === 'post') return true
    return modules?.[card.id as keyof ModuleSettings] !== false
  })

  const anyHovered = hovered !== null

  return (
    <section className="bg-white">
      <div className="container-page">

        {/* ── PART A — Search area ────────────────────────────────── */}
        <div className="pt-6 pb-4">
          <p className="text-sm text-gray-700 mb-3 font-medium">
            Search across{' '}
            <span className="text-primary font-bold">500+</span>{' '}
            verified sellers &amp; services in {city}
          </p>

          {/* Search bar */}
          <div className="relative flex items-center w-full h-[52px] border-2 border-gray-200 rounded-2xl bg-white hover:border-gray-300 focus-within:border-primary focus-within:ring-4 focus-within:ring-primary/10 transition-all duration-200">

            {/* City selector */}
            <div className="relative h-full shrink-0">
              <button
                onClick={() => setCityOpen(!cityOpen)}
                className="flex items-center gap-2 px-4 border-r border-gray-200 h-full hover:bg-gray-50 rounded-l-2xl transition-colors"
              >
                <MapPin className="w-4 h-4 text-primary" />
                <span className="font-semibold text-gray-900 text-sm">{city}</span>
                <ChevronDown className="w-3.5 h-3.5 text-gray-500" />
              </button>

              {cityOpen && (
                <div className="absolute top-[calc(100%+6px)] left-0 bg-white border border-gray-200 rounded-xl shadow-lg z-50 min-w-[150px]">
                  {CITIES.map((c) => (
                    <button
                      key={c}
                      onClick={() => { setCity(c); setCityOpen(false) }}
                      className={`block w-full text-left px-4 py-2.5 text-sm transition-colors first:rounded-t-xl last:rounded-b-xl ${
                        c === city
                          ? 'bg-primary/5 text-primary font-semibold'
                          : 'text-gray-800 hover:bg-gray-50'
                      }`}
                    >
                      {c}
                    </button>
                  ))}
                </div>
              )}
            </div>

            {/* Search input */}
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search for items, services, businesses..."
              className="flex-1 px-4 text-sm text-gray-900 placeholder:text-gray-500 focus:outline-none bg-transparent h-full"
            />

            {/* Search button */}
            <button className="bg-primary hover:bg-primary/90 h-full px-6 flex items-center gap-2 transition-colors shrink-0 rounded-r-2xl">
              <Search className="w-4 h-4 text-white" />
              <span className="text-white font-bold text-sm hidden sm:block">Search</span>
            </button>
          </div>

          {/* Trending pills */}
          <div className="flex items-center gap-2 mt-3 flex-wrap">
            <span className="text-xs text-gray-600 font-semibold">Popular:</span>
            {TRENDING.map((term) => (
              <Link
                key={term}
                href={`/search?q=${encodeURIComponent(term)}`}
                className="text-xs text-gray-800 font-medium bg-gray-100 hover:bg-gray-200 px-3 py-1.5 rounded-full transition-colors"
              >
                {term}
              </Link>
            ))}
          </div>
        </div>

        {/* ── PART B — Desktop: Netflix-style expanding row ──────── */}
        <div
          className="hidden md:flex gap-3 mt-2 pb-6"
          style={{ height: 256 }}
          onMouseLeave={() => setHovered(null)}
        >
          {/* Main banner — wide by default, shrinks to narrow on card hover */}
          <div
            className="relative rounded-2xl overflow-hidden"
            style={{
              flex: anyHovered ? '1 1 0' : '3 1 0',
              minWidth: 0,
              background: BANNER_BG,
              transition: 'flex 0.5s ease-in-out',
              cursor: 'default',
            }}
            onMouseEnter={() => setHovered(null)}
          >
            {/* Decorative circles */}
            <div className="absolute -right-8 -top-8 w-48 h-48 rounded-full bg-white/5" />
            <div className="absolute -right-4 -bottom-4 w-32 h-32 rounded-full bg-white/5" />
            <div className="absolute right-16 top-8 w-20 h-20 rounded-full bg-[#F59E0B]/20" />

            {/* Wide content — shown when banner is the big card */}
            <div
              className="absolute inset-0 flex flex-col justify-end p-6"
              style={{
                opacity: anyHovered ? 0 : 1,
                transition: 'opacity 0.25s ease-in-out',
                pointerEvents: anyHovered ? 'none' : 'auto',
              }}
            >
              <span className="inline-flex items-center self-start bg-[#F59E0B] text-white text-xs font-bold px-3 py-1 rounded-full mb-3">
                Mumbai&apos;s #1 Platform
              </span>
              <h1 className="font-bold text-white text-2xl leading-tight mb-2">
                Buy. Sell. Hire. Trade.<br />
                <span className="text-[#86efac]">All in one place.</span>
              </h1>
              <p className="text-white text-sm mb-4 font-medium">
                500+ verified sellers · 4 cities · Free to list
              </p>
              <Link
                href="/register"
                className="self-start bg-white text-primary font-bold text-sm px-5 py-2.5 rounded-xl hover:bg-gray-50 transition-colors flex items-center gap-2"
              >
                Get Started Free
                <ArrowRight className="w-4 h-4" />
              </Link>
            </div>

            {/* Narrow content — shown when banner shrinks */}
            <div
              className="absolute inset-0 flex flex-col items-center justify-center gap-2 p-3"
              style={{
                opacity: anyHovered ? 1 : 0,
                transition: 'opacity 0.25s ease-in-out',
                pointerEvents: anyHovered ? 'auto' : 'none',
              }}
            >
              <span className="bg-[#F59E0B] text-white text-[10px] font-bold px-2.5 py-1 rounded-full text-center">
                #1 PLATFORM
              </span>
              <span className="text-white font-bold text-sm text-center leading-tight">Oakkart</span>
              <span className="text-white text-[10px] font-semibold text-center">Mumbai</span>
            </div>
          </div>

          {/* 4 expandable section cards (filtered by module settings) */}
          {visibleCards.map((card) => {
            const isExpanded = hovered === card.id
            return (
              <Link
                key={card.id}
                href={card.href}
                className="relative rounded-2xl overflow-hidden"
                style={{
                  flex: isExpanded ? '3 1 0' : '1 1 0',
                  minWidth: 0,
                  background: card.bg,
                  transition: 'flex 0.5s ease-in-out',
                }}
                onMouseEnter={() => setHovered(card.id)}
              >
                {/* Collapsed content — centered icon + title */}
                <div
                  className="absolute inset-0 flex flex-col items-center justify-center gap-2.5 p-3"
                  style={{
                    opacity: isExpanded ? 0 : 1,
                    transition: 'opacity 0.2s ease-in-out',
                    pointerEvents: isExpanded ? 'none' : 'auto',
                  }}
                >
                  <card.Icon className="w-7 h-7 text-white" />
                  <div className="text-center">
                    <div className="text-white font-bold text-sm leading-tight">{card.title}</div>
                    <div className="text-white text-[10px] font-bold uppercase tracking-widest mt-0.5">
                      {card.id === 'market' ? 'C2C' : card.id === 'services' ? 'B2C' : card.id === 'business' ? 'B2B' : 'FREE'}
                    </div>
                  </div>
                </div>

                {/* Expanded content — full layout with CTA */}
                <div
                  className="absolute inset-0 flex flex-col justify-end p-6"
                  style={{
                    opacity: isExpanded ? 1 : 0,
                    transition: 'opacity 0.3s ease-in-out 0.1s',
                    pointerEvents: isExpanded ? 'auto' : 'none',
                  }}
                >
                  <span className="text-white text-[11px] font-bold uppercase tracking-widest mb-2">
                    {card.label}
                  </span>
                  <h2 className="font-bold text-white text-2xl leading-tight mb-2">
                    {card.title}
                  </h2>
                  <p className="text-white text-sm mb-5 leading-relaxed font-medium">
                    {card.description}
                  </p>
                  <div
                    className="self-start bg-white font-bold text-sm px-5 py-2.5 rounded-xl hover:bg-gray-50 transition-colors flex items-center gap-2"
                    style={{ color: card.ctaColor }}
                  >
                    {card.cta}
                    <ArrowRight className="w-4 h-4" />
                  </div>
                </div>
              </Link>
            )
          })}
        </div>

        {/* ── PART B — Mobile: banner + horizontal scroll cards ───── */}
        <div className="md:hidden mt-4 pb-6">

          {/* Banner */}
          <div
            className="relative rounded-2xl overflow-hidden h-40 mb-3"
            style={{ background: BANNER_BG }}
          >
            <div className="absolute -right-4 -top-4 w-32 h-32 rounded-full bg-white/5" />
            <div className="absolute right-8 top-6 w-12 h-12 rounded-full bg-[#F59E0B]/20" />
            <div className="absolute inset-0 flex flex-col justify-end p-4">
              <span className="inline-flex items-center self-start bg-[#F59E0B] text-white text-xs font-bold px-2.5 py-1 rounded-full mb-2">
                Mumbai&apos;s #1 Platform
              </span>
              <h1 className="font-bold text-white text-lg leading-tight mb-1">
                Buy. Sell. Hire. Trade.<br />
                <span className="text-[#86efac]">All in one place.</span>
              </h1>
              <p className="text-white text-xs font-medium">500+ verified sellers · Free to list</p>
            </div>
          </div>

          {/* Horizontal scroll section cards (filtered by module settings) */}
          <div className="flex gap-3 overflow-x-auto scrollbar-hide pb-1">
            {visibleCards.map((card) => (
              <Link
                key={card.id}
                href={card.href}
                className="relative rounded-2xl overflow-hidden shrink-0 min-w-[140px] h-24"
                style={{ background: card.bg }}
              >
                <card.Icon className="absolute top-2 right-2 w-6 h-6 text-white/30" />
                <div className="absolute inset-0 flex flex-col justify-between p-3">
                  <span className="text-white text-[10px] font-bold uppercase tracking-widest">
                    {card.id === 'market' ? 'C2C' : card.id === 'services' ? 'B2C' : card.id === 'business' ? 'B2B' : 'FREE'}
                  </span>
                  <div>
                    <h3 className="text-white font-bold text-sm">{card.title}</h3>
                    <p className="text-white text-xs font-medium">{card.subtitle}</p>
                  </div>
                </div>
              </Link>
            ))}
          </div>
        </div>

      </div>
    </section>
  )
}
