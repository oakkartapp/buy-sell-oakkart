// All prices stored in PAISE (₹1 = 100 paise) for Razorpay

export const PLANS = {
  seller: {
    free: {
      name: 'Free',
      price: 0,
      priceDisplay: '₹0',
      period: 'year',
      listings: 2,
      photos: 10,
      features: [
        '2 active listings',
        '10 photos per listing',
        'Basic seller profile',
        'WhatsApp leads',
      ],
    },
    basic: {
      name: 'Basic',
      price: 99900, // ₹999 in paise
      priceDisplay: '₹999',
      period: 'year',
      listings: 15,
      photos: 10,
      features: [
        '15 active listings',
        'Verified Seller badge',
        'Email lead alerts',
        'Seller storefront page',
        'Priority in search results',
      ],
    },
    pro: {
      name: 'Pro',
      price: 199900, // ₹1,999 in paise
      priceDisplay: '₹1,999',
      period: 'year',
      listings: -1, // unlimited
      photos: 20,
      badge: 'Most Popular',
      features: [
        'Unlimited listings',
        '20 photos per listing',
        'Verified Seller badge',
        'WhatsApp lead alerts',
        'Featured listing (1 free/month)',
        'Analytics dashboard',
        'Top search placement',
      ],
    },
  },
} as const

export type SellerPlan = keyof typeof PLANS.seller
export type PaidSellerPlan = Exclude<SellerPlan, 'free'>

export const BOOST_PRICES = {
  featured_7: {
    days: 7,
    price: 9900,   // ₹99 in paise
    priceDisplay: '₹99',
    label: '7 days',
  },
  featured_15: {
    days: 15,
    price: 19900,  // ₹199 in paise
    priceDisplay: '₹199',
    label: '15 days',
  },
  featured_30: {
    days: 30,
    price: 34900,  // ₹349 in paise
    priceDisplay: '₹349',
    label: '30 days',
    badge: 'Best Value',
  },
} as const

export type BoostType = keyof typeof BOOST_PRICES
