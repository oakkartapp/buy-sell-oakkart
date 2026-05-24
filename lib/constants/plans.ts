export interface Plan {
  id: string
  name: string
  section: 'market' | 'services' | 'business'
  tier: 'free' | 'basic' | 'pro' | 'premium'
  monthlyPrice: number
  yearlyPrice: number
  maxListings: number | null
  features: string[]
  isPopular?: boolean
  highlight?: string
}

export const SELLER_PLANS: Plan[] = [
  {
    id: 'seller_free',
    name: 'Free',
    section: 'market',
    tier: 'free',
    monthlyPrice: 0,
    yearlyPrice: 0,
    maxListings: 2,
    features: [
      '2 active listings',
      'Basic profile',
      'WhatsApp contact',
    ],
  },
  {
    id: 'seller_basic',
    name: 'Basic',
    section: 'market',
    tier: 'basic',
    monthlyPrice: 299,
    yearlyPrice: 999,
    maxListings: 15,
    features: [
      '15 listings',
      'Verified badge',
      'Priority approval (2 hrs)',
      'View count analytics',
    ],
  },
  {
    id: 'seller_pro',
    name: 'Pro',
    section: 'market',
    tier: 'pro',
    monthlyPrice: 599,
    yearlyPrice: 1999,
    maxListings: null,
    isPopular: true,
    highlight: 'Best value',
    features: [
      'Unlimited listings',
      'Featured badge',
      'Seller storefront page',
      'Lead notifications',
      'WhatsApp community access',
    ],
  },
]

export const SERVICE_PLANS: Plan[] = [
  {
    id: 'service_free',
    name: 'Free',
    section: 'services',
    tier: 'free',
    monthlyPrice: 0,
    yearlyPrice: 0,
    maxListings: 1,
    features: [
      'Basic profile listing',
      'WhatsApp contact',
    ],
  },
  {
    id: 'service_basic',
    name: 'Basic',
    section: 'services',
    tier: 'basic',
    monthlyPrice: 499,
    yearlyPrice: 1499,
    maxListings: null,
    features: [
      'Full profile with portfolio',
      'Verified badge',
      'Lead notifications',
      'Category priority listing',
    ],
  },
  {
    id: 'service_pro',
    name: 'Pro',
    section: 'services',
    tier: 'pro',
    monthlyPrice: 999,
    yearlyPrice: 2999,
    maxListings: null,
    isPopular: true,
    features: [
      'Everything in Basic',
      'Homepage featured slot',
      'Premium badge',
      'Lead analytics dashboard',
    ],
  },
]

export const BUSINESS_PLANS: Plan[] = [
  {
    id: 'business_free',
    name: 'Free',
    section: 'business',
    tier: 'free',
    monthlyPrice: 0,
    yearlyPrice: 0,
    maxListings: 3,
    features: [
      'Basic business profile',
      '3 products listed',
      'Enquiry form',
    ],
  },
  {
    id: 'business_basic',
    name: 'Basic',
    section: 'business',
    tier: 'basic',
    monthlyPrice: 999,
    yearlyPrice: 2999,
    maxListings: 25,
    features: [
      'Full storefront page',
      '25 products',
      'Verified Business badge',
      'Lead notifications',
      'Shareable URL',
    ],
  },
  {
    id: 'business_pro',
    name: 'Pro',
    section: 'business',
    tier: 'pro',
    monthlyPrice: 1999,
    yearlyPrice: 5999,
    maxListings: null,
    isPopular: true,
    features: [
      'Unlimited products',
      'Premium badge',
      'Featured in category',
      'International buyer visibility',
      'Analytics dashboard',
      'Export-ready badge',
    ],
  },
  {
    id: 'business_premium',
    name: 'Premium',
    section: 'business',
    tier: 'premium',
    monthlyPrice: 3499,
    yearlyPrice: 9999,
    maxListings: null,
    highlight: 'Enterprise',
    features: [
      'Everything in Pro',
      'Homepage featured slot',
      'Priority in search results',
      'WhatsApp bulk lead alerts',
      'Dedicated support',
    ],
  },
]

export const BOOST_PLANS = [
  { label: '7 Days', days: 7, price: 99 },
  { label: '15 Days', days: 15, price: 199 },
  { label: '30 Days', days: 30, price: 349 },
]
