-- ============================================================
-- Oakkart Platform — Initial Schema
-- Version 1.0
-- ============================================================

-- Enable required extensions
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";
CREATE EXTENSION IF NOT EXISTS "pgcrypto";

-- ============================================================
-- ENUMS
-- ============================================================

CREATE TYPE user_type AS ENUM ('buyer', 'seller', 'business', 'admin');
CREATE TYPE subscription_tier_seller AS ENUM ('free', 'basic', 'pro');
CREATE TYPE subscription_tier_business AS ENUM ('free', 'basic', 'pro', 'premium');
CREATE TYPE listing_condition AS ENUM ('new', 'like_new', 'good', 'fair');
CREATE TYPE listing_status AS ENUM ('pending', 'active', 'sold', 'expired', 'rejected');
CREATE TYPE product_status AS ENUM ('active', 'inactive');
CREATE TYPE section_type AS ENUM ('market', 'services', 'business');
CREATE TYPE lead_type AS ENUM ('market', 'service', 'business');
CREATE TYPE lead_status AS ENUM ('open', 'in_progress', 'closed');
CREATE TYPE lead_urgency AS ENUM ('immediate', 'within_week', 'within_month', 'flexible');
CREATE TYPE review_target_type AS ENUM ('seller', 'business', 'service_provider');
CREATE TYPE subscription_plan_type AS ENUM (
  'seller_basic', 'seller_pro',
  'business_basic', 'business_pro', 'business_premium',
  'service_basic', 'service_pro'
);
CREATE TYPE subscription_status AS ENUM ('pending', 'active', 'expired', 'cancelled');
CREATE TYPE featured_payment_status AS ENUM ('pending', 'active', 'expired');
CREATE TYPE report_status AS ENUM ('pending', 'reviewed', 'actioned');
CREATE TYPE page_type AS ENUM ('listing', 'business', 'service_provider');
CREATE TYPE gst_verification_status AS ENUM ('not_provided', 'pending', 'verified', 'failed');

-- ============================================================
-- CITIES
-- ============================================================

CREATE TABLE cities (
  id           uuid PRIMARY KEY DEFAULT uuid_generate_v4(),
  name         varchar(100) NOT NULL,
  slug         varchar(100) UNIQUE NOT NULL,
  state        varchar(100),
  is_active    boolean DEFAULT true,
  display_order int DEFAULT 0
);

INSERT INTO cities (name, slug, state, display_order) VALUES
  ('Mumbai',    'mumbai',    'Maharashtra', 1),
  ('Pune',      'pune',      'Maharashtra', 2),
  ('Delhi',     'delhi',     'Delhi',       3),
  ('Bangalore', 'bangalore', 'Karnataka',   4),
  ('Hyderabad', 'hyderabad', 'Telangana',   5),
  ('Chennai',   'chennai',   'Tamil Nadu',  6),
  ('Kolkata',   'kolkata',   'West Bengal', 7),
  ('Ahmedabad', 'ahmedabad', 'Gujarat',     8);

-- ============================================================
-- CATEGORIES
-- ============================================================

CREATE TABLE categories (
  id            uuid PRIMARY KEY DEFAULT uuid_generate_v4(),
  name          varchar(100) NOT NULL,
  slug          varchar(100) NOT NULL,
  icon_url      text,
  section       section_type NOT NULL,
  parent_id     uuid REFERENCES categories(id) ON DELETE SET NULL,
  display_order int DEFAULT 0,
  is_active     boolean DEFAULT true,
  UNIQUE(slug, section)
);

-- Market categories (parent)
INSERT INTO categories (name, slug, section, display_order) VALUES
  ('Electronics & Appliances', 'electronics-appliances', 'market', 1),
  ('Furniture & Home',         'furniture-home',         'market', 2),
  ('Vehicles',                 'vehicles',               'market', 3),
  ('Books & Education',        'books-education',        'market', 4),
  ('Fashion',                  'fashion',                'market', 5),
  ('Sports & Hobbies',         'sports-hobbies',         'market', 6),
  ('Property',                 'property',               'market', 7),
  ('Other',                    'other',                  'market', 8);

-- Services categories (parent)
INSERT INTO categories (name, slug, section, display_order) VALUES
  ('Home Services',           'home-services',        'services', 1),
  ('Move & Relocate',         'move-relocate',        'services', 2),
  ('Education & Tutoring',    'education-tutoring',   'services', 3),
  ('Beauty & Wellness',       'beauty-wellness',      'services', 4),
  ('Events & Occasions',      'events-occasions',     'services', 5),
  ('Professional Services',   'professional-services','services', 6),
  ('Vehicle Services',        'vehicle-services',     'services', 7);

-- Business categories (parent)
INSERT INTO categories (name, slug, section, display_order) VALUES
  ('Manufacturing & Industrial', 'manufacturing-industrial', 'business', 1),
  ('Wholesale & Distribution',   'wholesale-distribution',  'business', 2),
  ('Food & Beverage',            'food-beverage',           'business', 3),
  ('Garments & Textile',         'garments-textile',        'business', 4),
  ('Import / Export',            'import-export',           'business', 5);

-- ============================================================
-- USERS
-- ============================================================

CREATE TABLE users (
  id           uuid PRIMARY KEY DEFAULT uuid_generate_v4(),
  phone        varchar(15) UNIQUE NOT NULL,
  name         varchar(100),
  email        varchar(200),
  avatar_url   text,
  user_type    user_type NOT NULL DEFAULT 'buyer',
  city         varchar(50),
  area         varchar(100),
  whatsapp     varchar(15),
  is_verified  boolean DEFAULT false,
  verified_at  timestamp with time zone,
  created_at   timestamp with time zone DEFAULT now(),
  last_active  timestamp with time zone DEFAULT now()
);

-- RLS policies for users
ALTER TABLE users ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view their own profile"
  ON users FOR SELECT
  USING (auth.uid() = id);

CREATE POLICY "Users can update their own profile"
  ON users FOR UPDATE
  USING (auth.uid() = id);

-- ============================================================
-- SELLER PROFILES
-- ============================================================

CREATE TABLE seller_profiles (
  id                  uuid PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id             uuid NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  display_name        varchar(100),
  bio                 text,
  total_listings      int DEFAULT 0,
  rating              decimal(2,1),
  review_count        int DEFAULT 0,
  response_rate       int,
  member_since        timestamp with time zone DEFAULT now(),
  subscription_tier   subscription_tier_seller DEFAULT 'free',
  subscription_expires_at timestamp with time zone,
  is_featured         boolean DEFAULT false,
  created_at          timestamp with time zone DEFAULT now(),
  UNIQUE(user_id)
);

ALTER TABLE seller_profiles ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Seller profiles are publicly readable"
  ON seller_profiles FOR SELECT USING (true);

CREATE POLICY "Users can manage their own seller profile"
  ON seller_profiles FOR ALL
  USING (auth.uid() = user_id);

-- ============================================================
-- BUSINESS PROFILES
-- ============================================================

CREATE TABLE business_profiles (
  id                      uuid PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id                 uuid NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  slug                    varchar(200) UNIQUE NOT NULL,
  business_name           varchar(200) NOT NULL,
  tagline                 varchar(300),
  description             text,
  logo_url                text,
  banner_url              text,
  category                varchar(100),
  subcategory             varchar(100),
  city                    varchar(50),
  areas_served            text[] DEFAULT '{}',
  address                 text,
  phone                   varchar(15),
  whatsapp                varchar(15),
  website                 varchar(200),
  established_year        int,
  gst_number              varchar(20),
  gst_verification_status gst_verification_status DEFAULT 'not_provided',
  gst_verified_at         timestamp with time zone,
  gst_data                jsonb,
  is_export_ready         boolean DEFAULT false,
  certifications          text[] DEFAULT '{}',
  rating                  decimal(2,1),
  review_count            int DEFAULT 0,
  subscription_tier       subscription_tier_business DEFAULT 'free',
  subscription_expires_at timestamp with time zone,
  is_verified             boolean DEFAULT false,
  is_featured             boolean DEFAULT false,
  views_count             int DEFAULT 0,
  created_at              timestamp with time zone DEFAULT now()
);

ALTER TABLE business_profiles ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Business profiles are publicly readable"
  ON business_profiles FOR SELECT USING (true);

CREATE POLICY "Users can manage their own business profile"
  ON business_profiles FOR ALL
  USING (auth.uid() = user_id);

-- ============================================================
-- SERVICE PROVIDERS
-- ============================================================

CREATE TABLE service_providers (
  id                  uuid PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id             uuid NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  slug                varchar(200) UNIQUE NOT NULL,
  business_name       varchar(200),
  service_category    varchar(100),
  services_offered    text[] DEFAULT '{}',
  city                varchar(50),
  areas_served        text[] DEFAULT '{}',
  experience_years    int,
  about               text,
  portfolio_photos    text[] DEFAULT '{}',
  price_range_min     int,
  price_range_max     int,
  rating              decimal(2,1),
  review_count        int DEFAULT 0,
  response_time       varchar(50),
  is_verified         boolean DEFAULT false,
  subscription_tier   subscription_tier_seller DEFAULT 'free',
  subscription_expires_at timestamp with time zone,
  created_at          timestamp with time zone DEFAULT now(),
  UNIQUE(user_id)
);

ALTER TABLE service_providers ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Service providers are publicly readable"
  ON service_providers FOR SELECT USING (true);

CREATE POLICY "Users can manage their own service provider profile"
  ON service_providers FOR ALL
  USING (auth.uid() = user_id);

-- ============================================================
-- LISTINGS (Market — buy/sell)
-- ============================================================

CREATE TABLE listings (
  id             uuid PRIMARY KEY DEFAULT uuid_generate_v4(),
  seller_id      uuid NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  title          varchar(200) NOT NULL,
  slug           varchar(300) NOT NULL,
  description    text,
  category       varchar(100) NOT NULL,
  subcategory    varchar(100),
  condition      listing_condition,
  price          decimal(12,2),
  is_negotiable  boolean DEFAULT true,
  is_free        boolean DEFAULT false,
  photos         text[] DEFAULT '{}',
  city           varchar(50) NOT NULL,
  area           varchar(100),
  pincode        varchar(6),
  lat            decimal(10,7),
  lng            decimal(10,7),
  whatsapp       varchar(15),
  dynamic_fields jsonb DEFAULT '{}',
  status         listing_status DEFAULT 'pending',
  is_featured    boolean DEFAULT false,
  featured_until timestamp with time zone,
  views_count    int DEFAULT 0,
  contact_count  int DEFAULT 0,
  expires_at     timestamp with time zone,
  published_at   timestamp with time zone,
  created_at     timestamp with time zone DEFAULT now()
);

CREATE INDEX idx_listings_city ON listings(city);
CREATE INDEX idx_listings_category ON listings(category);
CREATE INDEX idx_listings_status ON listings(status);
CREATE INDEX idx_listings_seller_id ON listings(seller_id);
CREATE INDEX idx_listings_created_at ON listings(created_at DESC);
CREATE INDEX idx_listings_is_featured ON listings(is_featured) WHERE is_featured = true;

ALTER TABLE listings ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Active listings are publicly readable"
  ON listings FOR SELECT
  USING (status = 'active');

CREATE POLICY "Sellers can manage their own listings"
  ON listings FOR ALL
  USING (auth.uid() = seller_id);

-- ============================================================
-- PRODUCTS (B2B catalog items under a business)
-- ============================================================

CREATE TABLE products (
  id                uuid PRIMARY KEY DEFAULT uuid_generate_v4(),
  business_id       uuid NOT NULL REFERENCES business_profiles(id) ON DELETE CASCADE,
  title             varchar(200) NOT NULL,
  slug              varchar(300) NOT NULL,
  description       text,
  category          varchar(100),
  subcategory       varchar(100),
  photos            text[] DEFAULT '{}',
  brochure_pdf_url  text,
  price             decimal(12,2),
  price_unit        varchar(50),
  show_price        boolean DEFAULT true,
  min_order_quantity int,
  moq_unit          varchar(50),
  supply_capacity   varchar(100),
  specifications    jsonb DEFAULT '{}',
  is_featured       boolean DEFAULT false,
  status            product_status DEFAULT 'active',
  views_count       int DEFAULT 0,
  created_at        timestamp with time zone DEFAULT now()
);

CREATE INDEX idx_products_business_id ON products(business_id);
CREATE INDEX idx_products_category ON products(category);
CREATE INDEX idx_products_status ON products(status);

ALTER TABLE products ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Active products are publicly readable"
  ON products FOR SELECT
  USING (status = 'active');

-- ============================================================
-- LEADS (buyer requirements)
-- ============================================================

CREATE TABLE leads (
  id                      uuid PRIMARY KEY DEFAULT uuid_generate_v4(),
  buyer_name              varchar(100),
  buyer_phone             varchar(15),
  buyer_whatsapp          varchar(15),
  requirement_title       varchar(200),
  requirement_description text,
  category                varchar(100),
  city                    varchar(50),
  area                    varchar(100),
  budget_min              decimal(12,2),
  budget_max              decimal(12,2),
  quantity                varchar(100),
  urgency                 lead_urgency DEFAULT 'flexible',
  lead_type               lead_type NOT NULL,
  matched_providers       uuid[] DEFAULT '{}',
  status                  lead_status DEFAULT 'open',
  created_at              timestamp with time zone DEFAULT now()
);

CREATE INDEX idx_leads_city ON leads(city);
CREATE INDEX idx_leads_category ON leads(category);
CREATE INDEX idx_leads_lead_type ON leads(lead_type);
CREATE INDEX idx_leads_status ON leads(status);

ALTER TABLE leads ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Anyone can insert leads"
  ON leads FOR INSERT WITH CHECK (true);

-- ============================================================
-- REVIEWS
-- ============================================================

CREATE TABLE reviews (
  id                        uuid PRIMARY KEY DEFAULT uuid_generate_v4(),
  reviewer_id               uuid NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  target_type               review_target_type NOT NULL,
  target_id                 uuid NOT NULL,
  rating                    int NOT NULL CHECK (rating BETWEEN 1 AND 5),
  comment                   text,
  is_verified_transaction   boolean DEFAULT false,
  created_at                timestamp with time zone DEFAULT now(),
  UNIQUE(reviewer_id, target_type, target_id)
);

CREATE INDEX idx_reviews_target ON reviews(target_type, target_id);

ALTER TABLE reviews ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Reviews are publicly readable"
  ON reviews FOR SELECT USING (true);

CREATE POLICY "Users can create reviews"
  ON reviews FOR INSERT
  WITH CHECK (auth.uid() = reviewer_id);

-- ============================================================
-- SUBSCRIPTIONS
-- ============================================================

CREATE TABLE subscriptions (
  id                   uuid PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id              uuid NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  plan_name            varchar(100),
  plan_type            subscription_plan_type NOT NULL,
  amount               decimal(10,2),
  currency             varchar(3) DEFAULT 'INR',
  razorpay_order_id    varchar(200),
  razorpay_payment_id  varchar(200),
  status               subscription_status DEFAULT 'pending',
  starts_at            timestamp with time zone,
  expires_at           timestamp with time zone,
  created_at           timestamp with time zone DEFAULT now()
);

CREATE INDEX idx_subscriptions_user_id ON subscriptions(user_id);
CREATE INDEX idx_subscriptions_status ON subscriptions(status);

ALTER TABLE subscriptions ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view their own subscriptions"
  ON subscriptions FOR SELECT
  USING (auth.uid() = user_id);

-- ============================================================
-- FEATURED PAYMENTS (one-time boosts)
-- ============================================================

CREATE TABLE featured_payments (
  id                  uuid PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id             uuid NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  listing_id          uuid REFERENCES listings(id) ON DELETE SET NULL,
  duration_days       int NOT NULL,
  amount              decimal(10,2) NOT NULL,
  razorpay_payment_id varchar(200),
  status              featured_payment_status DEFAULT 'pending',
  starts_at           timestamp with time zone,
  expires_at          timestamp with time zone,
  created_at          timestamp with time zone DEFAULT now()
);

ALTER TABLE featured_payments ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view their own featured payments"
  ON featured_payments FOR SELECT
  USING (auth.uid() = user_id);

-- ============================================================
-- SAVED LISTINGS (wishlist)
-- ============================================================

CREATE TABLE saved_listings (
  id          uuid PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id     uuid NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  listing_id  uuid NOT NULL REFERENCES listings(id) ON DELETE CASCADE,
  created_at  timestamp with time zone DEFAULT now(),
  UNIQUE(user_id, listing_id)
);

ALTER TABLE saved_listings ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can manage their own saved listings"
  ON saved_listings FOR ALL
  USING (auth.uid() = user_id);

-- ============================================================
-- REPORTS
-- ============================================================

CREATE TABLE reports (
  id           uuid PRIMARY KEY DEFAULT uuid_generate_v4(),
  reporter_id  uuid REFERENCES users(id) ON DELETE SET NULL,
  listing_id   uuid NOT NULL REFERENCES listings(id) ON DELETE CASCADE,
  reason       varchar(200) NOT NULL,
  description  text,
  status       report_status DEFAULT 'pending',
  created_at   timestamp with time zone DEFAULT now()
);

ALTER TABLE reports ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can create reports"
  ON reports FOR INSERT
  WITH CHECK (true);

-- ============================================================
-- PAGE VIEWS (analytics)
-- ============================================================

CREATE TABLE page_views (
  id          uuid PRIMARY KEY DEFAULT uuid_generate_v4(),
  page_type   page_type NOT NULL,
  page_id     uuid NOT NULL,
  city        varchar(50),
  source      varchar(100),
  created_at  timestamp with time zone DEFAULT now()
);

CREATE INDEX idx_page_views_page ON page_views(page_type, page_id);
CREATE INDEX idx_page_views_created_at ON page_views(created_at DESC);

-- page_views is insert-only, no RLS needed for anonymous tracking
ALTER TABLE page_views ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Anyone can insert page views"
  ON page_views FOR INSERT WITH CHECK (true);

-- ============================================================
-- SERVICE PACKAGES (Phase 2 — schema ready now)
-- ============================================================

CREATE TABLE service_packages (
  id             uuid PRIMARY KEY DEFAULT uuid_generate_v4(),
  provider_id    uuid NOT NULL REFERENCES service_providers(id) ON DELETE CASCADE,
  service_name   varchar(200) NOT NULL,
  category       varchar(100),
  price          decimal(10,2),
  duration_mins  int,
  unit           varchar(50),
  description    text,
  what_included  text[] DEFAULT '{}',
  rating         decimal(2,1),
  review_count   int DEFAULT 0,
  is_available   boolean DEFAULT true,
  created_at     timestamp with time zone DEFAULT now()
);

-- ============================================================
-- HELPER FUNCTIONS
-- ============================================================

-- Auto-update listing expires_at when published
CREATE OR REPLACE FUNCTION set_listing_expiry()
RETURNS TRIGGER AS $$
BEGIN
  IF NEW.status = 'active' AND OLD.status != 'active' THEN
    NEW.published_at = now();
    NEW.expires_at = now() + INTERVAL '30 days';
  END IF;
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER listing_expiry_trigger
  BEFORE UPDATE ON listings
  FOR EACH ROW
  EXECUTE FUNCTION set_listing_expiry();

-- Increment view count
CREATE OR REPLACE FUNCTION increment_view_count(
  p_table text,
  p_id uuid
)
RETURNS void AS $$
BEGIN
  EXECUTE format('UPDATE %I SET views_count = views_count + 1 WHERE id = $1', p_table)
  USING p_id;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- ============================================================
-- STORAGE BUCKETS (run in Supabase dashboard or via CLI)
-- ============================================================
-- INSERT INTO storage.buckets (id, name, public) VALUES ('listing-photos', 'listing-photos', true);
-- INSERT INTO storage.buckets (id, name, public) VALUES ('business-assets', 'business-assets', true);
-- INSERT INTO storage.buckets (id, name, public) VALUES ('avatars', 'avatars', true);
-- INSERT INTO storage.buckets (id, name, public) VALUES ('brochures', 'brochures', true);
