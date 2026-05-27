import type { Metadata } from 'next'
import dynamic from 'next/dynamic'
import { createClient } from '@/lib/supabase/server'
import { getModuleSettings } from '@/lib/settings/getModuleSettings'
import type { ListingCardData } from '@/components/listings/ListingCard'
import Header from '@/components/layout/Header'
import HeroBanner from '@/components/home/HeroBanner'
import SectionDivider from '@/components/home/SectionDivider'
import MarketSection from '@/components/home/MarketSection'
import StatsBar from '@/components/home/StatsBar'
import SellerCTA from '@/components/home/SellerCTA'
import CitySelector from '@/components/home/CitySelector'
import StructuredData from '@/components/seo/StructuredData'

// Lazy-load below-fold sections
const ServicesSection = dynamic(() => import('@/components/home/ServicesSection'))
const BusinessSection = dynamic(() => import('@/components/home/BusinessSection'))
const FooterSection = dynamic(() => import('@/components/home/FooterSection'))

export const revalidate = 300

export const metadata: Metadata = {
  title: 'Oakkart — Buy. Sell. Hire. Trade. Locally.',
  description:
    "Mumbai's most trusted hyperlocal marketplace. Buy & sell second-hand goods, hire local professionals, and connect with B2B suppliers. 500+ verified sellers, direct WhatsApp contact.",
  openGraph: {
    title: 'Oakkart — Buy. Sell. Hire. Trade. Locally.',
    description: "Mumbai's most trusted hyperlocal marketplace.",
    url: 'https://oakkart.com',
    type: 'website',
  },
}

const websiteStructuredData = {
  '@context': 'https://schema.org',
  '@type': 'WebSite',
  name: 'Oakkart',
  url: 'https://oakkart.com',
  description: "Mumbai's most trusted hyperlocal commerce platform",
  potentialAction: {
    '@type': 'SearchAction',
    target: {
      '@type': 'EntryPoint',
      urlTemplate: 'https://oakkart.com/search?q={search_term_string}',
    },
    'query-input': 'required name=search_term_string',
  },
}

export default async function HomePage() {
  const [supabase, modules] = await Promise.all([
    createClient(),
    getModuleSettings(),
  ])

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const { data } = await (supabase as any)
    .from('listings')
    .select(`
      id, title, slug, price, is_negotiable, is_free,
      photos, city, area, category, condition, is_featured,
      views_count, created_at, published_at, whatsapp
    `)
    .eq('status', 'active')
    .order('is_featured', { ascending: false })
    .order('published_at', { ascending: false })
    .limit(4)
  const freshListings = (data ?? []) as ListingCardData[]

  return (
    <>
      <StructuredData data={websiteStructuredData} />
      <Header />
      <main>
        {/* 1 — Hero banner */}
        <HeroBanner modules={modules} />

        {/* 2 — Market section */}
        <SectionDivider />
        <MarketSection listings={freshListings} />

        {/* 3 — Services section (conditional) */}
        {modules.services && (
          <>
            <SectionDivider />
            <ServicesSection />
          </>
        )}

        {/* 4 — Business section (conditional) */}
        {modules.business && (
          <>
            <SectionDivider />
            <BusinessSection />
          </>
        )}

        {/* 5 — Stats bar */}
        <SectionDivider />
        <StatsBar />

        {/* 6 — Seller CTA */}
        <SellerCTA />

        {/* 7 — City selector */}
        <CitySelector />
      </main>
      <FooterSection modules={modules} />
    </>
  )
}
