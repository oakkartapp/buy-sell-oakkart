import type { Metadata } from 'next'
import type { Listing, BusinessProfile, ServiceProvider } from '@/lib/types'

const APP_URL = process.env.NEXT_PUBLIC_APP_URL ?? 'https://oakkart.com'

export function listingMeta(listing: Listing): Metadata {
  const price = listing.price ? `₹${new Intl.NumberFormat('en-IN').format(listing.price)}` : 'Free'
  const location = [listing.area, listing.city].filter(Boolean).join(', ')

  return {
    title: `${listing.title} for Sale in ${location}`,
    description: `${listing.title} available in ${location}. Price: ${price}. Contact seller on WhatsApp. Verified listing on Oakkart.`,
    openGraph: {
      title: `${listing.title} — ${price}`,
      description: listing.description ?? `${listing.title} for sale in ${location} on Oakkart.`,
      images: listing.photos[0] ? [{ url: listing.photos[0] }] : [],
      url: `${APP_URL}/listing/${listing.slug}`,
    },
  }
}

export function categoryMeta(categoryName: string, city: string, count: number): Metadata {
  return {
    title: `${categoryName} for Sale in ${city} | Buy Used ${categoryName} — Oakkart`,
    description: `Buy and sell used ${categoryName.toLowerCase()} in ${city}. ${count}+ verified listings. Trusted local marketplace on Oakkart.`,
    openGraph: {
      title: `${categoryName} in ${city} | Oakkart`,
      description: `${count}+ verified ${categoryName.toLowerCase()} listings in ${city}.`,
    },
  }
}

export function businessMeta(business: BusinessProfile): Metadata {
  const location = business.city ?? 'India'

  return {
    title: `${business.business_name} — ${business.category ?? 'Business'} in ${location} | Oakkart`,
    description: `${business.business_name} is a trusted ${business.category?.toLowerCase() ?? 'business'} in ${location}. ${business.tagline ?? 'Contact for bulk quotes and enquiries.'}`,
    openGraph: {
      title: business.business_name,
      description: business.tagline ?? `Trusted ${business.category} in ${location}`,
      images: business.logo_url ? [{ url: business.logo_url }] : [],
      url: `${APP_URL}/business/${business.city?.toLowerCase()}/${business.slug}`,
    },
  }
}

export function serviceProviderMeta(provider: ServiceProvider): Metadata {
  const location = provider.city ?? 'India'

  return {
    title: `${provider.business_name ?? 'Service Provider'} — ${provider.service_category} in ${location} | Oakkart`,
    description: `${provider.business_name} offers ${provider.service_category?.toLowerCase()} services in ${location}. Verified, rated, and trusted. Contact on WhatsApp.`,
  }
}

export function cityMeta(cityName: string): Metadata {
  return {
    title: `Buy Sell & Local Services in ${cityName} | Oakkart`,
    description: `Oakkart ${cityName} — trusted marketplace for buying, selling, and local services. Verified sellers, affordable prices. Browse 1000s of listings.`,
  }
}
