-- ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
-- SECTION A: Service packages table
-- UrbanCompany-style packages per provider
-- ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

CREATE TABLE IF NOT EXISTS service_packages (
  id               uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  provider_id      uuid REFERENCES service_providers(id) ON DELETE CASCADE,
  name             varchar(200) NOT NULL,
  description      text,
  what_is_included text[] DEFAULT '{}',
  service_type     varchar(100),
  tier             varchar(50),
  price            decimal(10,2),
  original_price   decimal(10,2),
  unit             varchar(50),
  duration_mins    int,
  is_most_booked   boolean DEFAULT false,
  is_available     boolean DEFAULT true,
  display_order    int DEFAULT 0,
  created_at       timestamptz DEFAULT now()
);

ALTER TABLE service_packages ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Public reads active packages" ON service_packages;
CREATE POLICY "Public reads active packages"
  ON service_packages FOR SELECT
  USING (is_available = true);

-- Guard: add display_order if table existed before this column was added
ALTER TABLE service_packages ADD COLUMN IF NOT EXISTS display_order int DEFAULT 0;

CREATE INDEX IF NOT EXISTS idx_packages_provider ON service_packages(provider_id);
CREATE INDEX IF NOT EXISTS idx_packages_order ON service_packages(provider_id, display_order);

-- ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
-- SECTION B: Add columns to service_providers
-- ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

ALTER TABLE service_providers
  ADD COLUMN IF NOT EXISTS availability_text varchar(100),
  ADD COLUMN IF NOT EXISTS warranty_text varchar(200),
  ADD COLUMN IF NOT EXISTS is_instant boolean DEFAULT false,
  ADD COLUMN IF NOT EXISTS total_bookings int DEFAULT 0,
  ADD COLUMN IF NOT EXISTS business_hours jsonb,
  ADD COLUMN IF NOT EXISTS whatsapp varchar(15),
  ADD COLUMN IF NOT EXISTS phone varchar(15);

CREATE INDEX IF NOT EXISTS idx_providers_category ON service_providers(service_category);
CREATE INDEX IF NOT EXISTS idx_providers_city ON service_providers(city);
CREATE INDEX IF NOT EXISTS idx_providers_verified ON service_providers(is_verified);
CREATE INDEX IF NOT EXISTS idx_providers_bookings ON service_providers(total_bookings DESC);

-- ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
-- SECTION C: Add columns to business_profiles
-- ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

ALTER TABLE business_profiles
  ADD COLUMN IF NOT EXISTS response_time varchar(50),
  ADD COLUMN IF NOT EXISTS total_enquiries int DEFAULT 0,
  ADD COLUMN IF NOT EXISTS business_hours jsonb,
  ADD COLUMN IF NOT EXISTS social_links jsonb,
  ADD COLUMN IF NOT EXISTS business_type varchar(50);

CREATE INDEX IF NOT EXISTS idx_business_category ON business_profiles(category);
CREATE INDEX IF NOT EXISTS idx_business_city ON business_profiles(city);
CREATE INDEX IF NOT EXISTS idx_business_verified ON business_profiles(is_verified);
CREATE INDEX IF NOT EXISTS idx_business_featured ON business_profiles(is_featured);
