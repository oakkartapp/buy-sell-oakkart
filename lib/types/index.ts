import type { Database } from './database'

// Table row types
export type City = Database['public']['Tables']['cities']['Row']
export type Category = Database['public']['Tables']['categories']['Row']
export type User = Database['public']['Tables']['users']['Row']
export type SellerProfile = Database['public']['Tables']['seller_profiles']['Row']
export type BusinessProfile = Database['public']['Tables']['business_profiles']['Row']
export type ServiceProvider = Database['public']['Tables']['service_providers']['Row']
export type Listing = Database['public']['Tables']['listings']['Row']
export type Product = Database['public']['Tables']['products']['Row']
export type Lead = Database['public']['Tables']['leads']['Row']
export type Review = Database['public']['Tables']['reviews']['Row']
export type Subscription = Database['public']['Tables']['subscriptions']['Row']
export type SavedListing = Database['public']['Tables']['saved_listings']['Row']
export type Report = Database['public']['Tables']['reports']['Row']
export type PageView = Database['public']['Tables']['page_views']['Row']

// Insert types
export type ListingInsert = Database['public']['Tables']['listings']['Insert']
export type LeadInsert = Database['public']['Tables']['leads']['Insert']

// Enum types
export type UserType = 'buyer' | 'seller' | 'business' | 'admin'
export type ListingCondition = 'new' | 'like_new' | 'good' | 'fair'
export type ListingStatus = 'pending' | 'active' | 'sold' | 'expired' | 'rejected'
export type SectionType = 'market' | 'services' | 'business'
export type LeadType = 'market' | 'service' | 'business'
export type SubscriptionTierSeller = 'free' | 'basic' | 'pro'
export type SubscriptionTierBusiness = 'free' | 'basic' | 'pro' | 'premium'

// Enriched types (with joins)
export interface ListingWithSeller extends Listing {
  seller: Pick<User, 'id' | 'name' | 'avatar_url'> & {
    seller_profile: Pick<
      SellerProfile,
      'display_name' | 'rating' | 'review_count' | 'is_featured' | 'subscription_tier'
    > | null
  }
}

// Browse page listing (Supabase join result)
export interface ListingBrowse {
  id: string
  title: string
  slug: string
  price: number | null
  is_negotiable: boolean
  is_free: boolean
  photos: string[]
  city: string
  area: string | null
  category: string
  subcategory: string | null
  condition: 'new' | 'like_new' | 'good' | 'fair' | null
  is_featured: boolean
  featured_until: string | null
  views_count: number
  published_at: string | null
  created_at: string
  whatsapp: string | null
  seller_profiles: {
    display_name: string | null
    rating: number | null
    subscription_tier: 'free' | 'basic' | 'pro'
  } | null
}

// Listing detail page (full join with seller + user)
export interface ListingDetail extends Omit<ListingBrowse, 'seller_profiles'> {
  description: string | null
  dynamic_fields: Record<string, string | number | boolean | null>
  seller_profiles: {
    id: string
    display_name: string | null
    rating: number | null
    review_count: number
    total_listings: number
    member_since: string
    subscription_tier: 'free' | 'basic' | 'pro'
    response_rate: number | null
    users: {
      is_verified: boolean
      whatsapp: string | null
      avatar_url: string | null
      name: string | null
    } | null
  } | null
}

// Browse filter state (synced with URL params)
export interface BrowseFilters {
  city?: string
  category?: string
  subcategory?: string
  condition?: string
  minPrice?: number
  maxPrice?: number
  area?: string
  verifiedOnly?: boolean
  featuredOnly?: boolean
  sort?: 'newest' | 'price_low' | 'price_high' | 'most_viewed' | 'featured'
  page?: number
}

export interface BusinessWithProducts extends BusinessProfile {
  products: Product[]
}

// UI-specific types
export interface CategoryItem {
  id: string
  name: string
  slug: string
  iconName: string
  section: SectionType
  count?: number
}

export interface CityOption {
  name: string
  slug: string
  state: string
}

export interface PriceRange {
  min: number
  max: number
}

export interface ListingFilters {
  category?: string
  subcategory?: string
  city?: string
  area?: string
  condition?: ListingCondition
  minPrice?: number
  maxPrice?: number
  sortBy?: 'newest' | 'price_asc' | 'price_desc' | 'featured'
}

export interface SubscriptionPlan {
  id: string
  name: string
  tier: string
  monthlyPrice: number
  yearlyPrice: number
  features: string[]
  isPopular?: boolean
  section: SectionType
}

export interface NavItem {
  label: string
  href: string
  section?: SectionType
}
