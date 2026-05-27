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

// Browse page listing (Supabase join result — no seller join, listings.seller_id → users.id not → seller_profiles)
export interface ListingBrowse {
  id: string
  title: string
  slug: string
  seller_id: string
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
}

// Trust score data (from trust_scores table)
export interface TrustScoreData {
  phone_verified: boolean
  whatsapp_verified: boolean
  community_verified: boolean
  gst_verified: boolean
  id_verified: boolean
}

// Listing detail page (listing + seller fetched separately)
export interface ListingDetail extends ListingBrowse {
  description: string | null
  dynamic_fields: Record<string, string | number | boolean | null>
  seller_profiles: {
    id: string
    user_id: string
    display_name: string | null
    rating: number | null
    review_count: number
    total_listings: number
    member_since: string
    subscription_tier: 'free' | 'basic' | 'pro'
    response_rate: number | null
    // RLS fix: is_verified read from seller_profiles directly (not users join which RLS blocks publicly)
    is_verified?: boolean
    is_community_verified?: boolean
    is_top_seller?: boolean
    users: {
      whatsapp: string | null
      avatar_url: string | null
      name: string | null
    } | null
  } | null
  trust_scores?: TrustScoreData | null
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

// ─── Services types ───────────────────────────────────────────────────────────

export interface ServiceProviderBrowse {
  id: string
  slug: string
  business_name: string | null
  service_category: string | null
  services_offered: string[]
  city: string | null
  areas_served: string[]
  experience_years: number | null
  about: string | null
  portfolio_photos: string[]
  price_range_min: number | null
  price_range_max: number | null
  rating: number | null
  review_count: number
  response_time: string | null
  is_verified: boolean
  is_instant: boolean
  total_bookings: number
  subscription_tier: 'free' | 'basic' | 'pro'
  whatsapp: string | null
  phone: string | null
}

export interface ServicePackage {
  id: string
  provider_id: string
  name: string
  description: string | null
  what_is_included: string[]
  service_type: string | null
  tier: string | null
  price: number | null
  original_price: number | null
  unit: string | null
  duration_mins: number | null
  is_most_booked: boolean
  is_available: boolean
  display_order: number
}

export interface ServiceProviderDetail extends ServiceProviderBrowse {
  availability_text: string | null
  warranty_text: string | null
  business_hours: Record<string, string> | null
}

// ─── Business types ──────────────────────────────────────────────────────────

export interface BusinessBrowse {
  id: string
  slug: string
  business_name: string
  tagline: string | null
  description: string | null
  logo_url: string | null
  banner_url: string | null
  category: string | null
  city: string | null
  areas_served: string[]
  phone: string | null
  whatsapp: string | null
  established_year: number | null
  is_export_ready: boolean
  is_verified: boolean
  is_featured: boolean
  rating: number | null
  review_count: number
  response_time: string | null
  subscription_tier: 'free' | 'basic' | 'pro' | 'premium'
  business_type: string | null
  gst_number: string | null
}

export interface BusinessProductCard {
  id: string
  title: string
  slug: string
  photos: string[]
  price: number | null
  price_unit: string | null
  show_price: boolean
  is_featured: boolean
  min_order_quantity: number | null
  moq_unit: string | null
  specifications: Record<string, string | number> | null
}

export interface BusinessDetail extends BusinessBrowse {
  address: string | null
  website: string | null
  certifications: string[]
  gst_verification_status: string
  business_hours: Record<string, string> | null
  social_links: Record<string, string> | null
  total_enquiries: number
  views_count: number
}
