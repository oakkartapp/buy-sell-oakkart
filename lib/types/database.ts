export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[]

export type Database = {
  public: {
    Tables: {
      cities: {
        Row: {
          id: string
          name: string
          slug: string
          state: string | null
          is_active: boolean
          display_order: number
        }
        Insert: Omit<Database['public']['Tables']['cities']['Row'], 'id'>
        Update: Partial<Database['public']['Tables']['cities']['Insert']>
      }
      categories: {
        Row: {
          id: string
          name: string
          slug: string
          icon_url: string | null
          section: 'market' | 'services' | 'business'
          parent_id: string | null
          display_order: number
          is_active: boolean
        }
        Insert: Omit<Database['public']['Tables']['categories']['Row'], 'id'>
        Update: Partial<Database['public']['Tables']['categories']['Insert']>
      }
      users: {
        Row: {
          id: string
          phone: string
          name: string | null
          email: string | null
          avatar_url: string | null
          user_type: 'buyer' | 'seller' | 'business' | 'admin'
          city: string | null
          area: string | null
          whatsapp: string | null
          is_verified: boolean
          verified_at: string | null
          created_at: string
          last_active: string
        }
        Insert: Omit<Database['public']['Tables']['users']['Row'], 'id' | 'created_at' | 'last_active'>
        Update: Partial<Database['public']['Tables']['users']['Insert']>
      }
      seller_profiles: {
        Row: {
          id: string
          user_id: string
          display_name: string | null
          bio: string | null
          total_listings: number
          rating: number | null
          review_count: number
          response_rate: number | null
          member_since: string
          subscription_tier: 'free' | 'basic' | 'pro'
          subscription_expires_at: string | null
          is_featured: boolean
          created_at: string
        }
        Insert: Omit<Database['public']['Tables']['seller_profiles']['Row'], 'id' | 'created_at' | 'member_since'>
        Update: Partial<Database['public']['Tables']['seller_profiles']['Insert']>
      }
      business_profiles: {
        Row: {
          id: string
          user_id: string
          slug: string
          business_name: string
          tagline: string | null
          description: string | null
          logo_url: string | null
          banner_url: string | null
          category: string | null
          subcategory: string | null
          city: string | null
          areas_served: string[]
          address: string | null
          phone: string | null
          whatsapp: string | null
          website: string | null
          established_year: number | null
          gst_number: string | null
          gst_verification_status: 'not_provided' | 'pending' | 'verified' | 'failed'
          gst_verified_at: string | null
          gst_data: Json | null
          is_export_ready: boolean
          certifications: string[]
          rating: number | null
          review_count: number
          subscription_tier: 'free' | 'basic' | 'pro' | 'premium'
          subscription_expires_at: string | null
          is_verified: boolean
          is_featured: boolean
          views_count: number
          created_at: string
        }
        Insert: Omit<Database['public']['Tables']['business_profiles']['Row'], 'id' | 'created_at'>
        Update: Partial<Database['public']['Tables']['business_profiles']['Insert']>
      }
      service_providers: {
        Row: {
          id: string
          user_id: string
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
          whatsapp: string | null
          phone: string | null
          availability_text: string | null
          warranty_text: string | null
          business_hours: Record<string, string> | null
          subscription_tier: 'free' | 'basic' | 'pro'
          subscription_expires_at: string | null
          created_at: string
        }
        Insert: Omit<Database['public']['Tables']['service_providers']['Row'], 'id' | 'created_at'>
        Update: Partial<Database['public']['Tables']['service_providers']['Insert']>
      }
      listings: {
        Row: {
          id: string
          seller_id: string
          title: string
          slug: string
          description: string | null
          category: string
          subcategory: string | null
          condition: 'new' | 'like_new' | 'good' | 'fair' | null
          price: number | null
          is_negotiable: boolean
          is_free: boolean
          photos: string[]
          city: string
          area: string | null
          pincode: string | null
          lat: number | null
          lng: number | null
          whatsapp: string | null
          dynamic_fields: Json
          status: 'pending' | 'active' | 'sold' | 'expired' | 'rejected'
          is_featured: boolean
          featured_until: string | null
          views_count: number
          contact_count: number
          expires_at: string | null
          published_at: string | null
          created_at: string
        }
        Insert: Omit<Database['public']['Tables']['listings']['Row'], 'id' | 'created_at'>
        Update: Partial<Database['public']['Tables']['listings']['Insert']>
      }
      products: {
        Row: {
          id: string
          business_id: string
          title: string
          slug: string
          description: string | null
          category: string | null
          subcategory: string | null
          photos: string[]
          brochure_pdf_url: string | null
          price: number | null
          price_unit: string | null
          show_price: boolean
          min_order_quantity: number | null
          moq_unit: string | null
          supply_capacity: string | null
          specifications: Json
          is_featured: boolean
          status: 'active' | 'inactive'
          views_count: number
          created_at: string
        }
        Insert: Omit<Database['public']['Tables']['products']['Row'], 'id' | 'created_at'>
        Update: Partial<Database['public']['Tables']['products']['Insert']>
      }
      leads: {
        Row: {
          id: string
          buyer_name: string | null
          buyer_phone: string | null
          buyer_whatsapp: string | null
          requirement_title: string | null
          requirement_description: string | null
          category: string | null
          city: string | null
          area: string | null
          budget_min: number | null
          budget_max: number | null
          quantity: string | null
          urgency: 'immediate' | 'within_week' | 'within_month' | 'flexible'
          lead_type: 'market' | 'service' | 'business'
          matched_providers: string[]
          status: 'open' | 'in_progress' | 'closed'
          created_at: string
        }
        Insert: Omit<Database['public']['Tables']['leads']['Row'], 'id' | 'created_at'>
        Update: Partial<Database['public']['Tables']['leads']['Insert']>
      }
      reviews: {
        Row: {
          id: string
          reviewer_id: string
          target_type: 'seller' | 'business' | 'service_provider'
          target_id: string
          listing_id: string | null
          rating: number
          comment: string | null
          is_verified_transaction: boolean
          created_at: string
        }
        Insert: Omit<Database['public']['Tables']['reviews']['Row'], 'id' | 'created_at'>
        Update: Partial<Database['public']['Tables']['reviews']['Insert']>
      }
      subscriptions: {
        Row: {
          id: string
          user_id: string
          plan_name: string | null
          plan_type: string
          amount: number | null
          currency: string
          razorpay_order_id: string | null
          razorpay_payment_id: string | null
          status: 'pending' | 'active' | 'expired' | 'cancelled'
          starts_at: string | null
          expires_at: string | null
          created_at: string
        }
        Insert: Omit<Database['public']['Tables']['subscriptions']['Row'], 'id' | 'created_at'>
        Update: Partial<Database['public']['Tables']['subscriptions']['Insert']>
      }
      featured_payments: {
        Row: {
          id: string
          user_id: string
          listing_id: string | null
          duration_days: number
          amount: number
          razorpay_payment_id: string | null
          status: 'pending' | 'active' | 'expired'
          starts_at: string | null
          expires_at: string | null
          created_at: string
        }
        Insert: Omit<Database['public']['Tables']['featured_payments']['Row'], 'id' | 'created_at'>
        Update: Partial<Database['public']['Tables']['featured_payments']['Insert']>
      }
      saved_listings: {
        Row: {
          id: string
          user_id: string
          listing_id: string
          created_at: string
        }
        Insert: Omit<Database['public']['Tables']['saved_listings']['Row'], 'id' | 'created_at'>
        Update: Partial<Database['public']['Tables']['saved_listings']['Insert']>
      }
      reports: {
        Row: {
          id: string
          reporter_id: string | null
          listing_id: string
          reason: string
          description: string | null
          status: 'pending' | 'reviewed' | 'actioned'
          created_at: string
        }
        Insert: Omit<Database['public']['Tables']['reports']['Row'], 'id' | 'created_at'>
        Update: Partial<Database['public']['Tables']['reports']['Insert']>
      }
      page_views: {
        Row: {
          id: string
          page_type: 'listing' | 'business' | 'service_provider'
          page_id: string
          city: string | null
          source: string | null
          created_at: string
        }
        Insert: Omit<Database['public']['Tables']['page_views']['Row'], 'id' | 'created_at'>
        Update: Partial<Database['public']['Tables']['page_views']['Insert']>
      }
    }
    Views: Record<string, never>
    Functions: Record<string, never>
    Enums: {
      user_type: 'buyer' | 'seller' | 'business' | 'admin'
      listing_condition: 'new' | 'like_new' | 'good' | 'fair'
      listing_status: 'pending' | 'active' | 'sold' | 'expired' | 'rejected'
      section_type: 'market' | 'services' | 'business'
      lead_type: 'market' | 'service' | 'business'
      lead_status: 'open' | 'in_progress' | 'closed'
    }
  }
}
