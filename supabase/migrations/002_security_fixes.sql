-- ============================================================
-- Oakkart Platform — Security Fixes
-- Version 2.0
-- Audit fixes: C2, H5, H6, H7, M5, M6
-- ============================================================

-- ============================================================
-- C2: Fix SQL injection in increment_view_count
-- Add whitelist check before EXECUTE
-- ============================================================

CREATE OR REPLACE FUNCTION increment_view_count(
  p_table text,
  p_id uuid
)
RETURNS void AS $$
BEGIN
  IF p_table NOT IN ('listings', 'business_profiles', 'service_providers') THEN
    RAISE EXCEPTION 'Invalid table name: %', p_table;
  END IF;

  EXECUTE format('UPDATE %I SET views_count = views_count + 1 WHERE id = $1', p_table)
  USING p_id;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- ============================================================
-- H5: Enable RLS on service_packages + add policies
-- ============================================================

ALTER TABLE service_packages ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Active packages are publicly readable" ON service_packages;
CREATE POLICY "Active packages are publicly readable"
  ON service_packages FOR SELECT
  USING (is_available = true);

DROP POLICY IF EXISTS "Providers can manage their own packages" ON service_packages;
CREATE POLICY "Providers can manage their own packages"
  ON service_packages FOR ALL
  USING (
    auth.uid() = (
      SELECT user_id FROM service_providers
      WHERE id = provider_id
    )
  );

-- ============================================================
-- H6: Products — business owners can manage their own products
-- ============================================================

DROP POLICY IF EXISTS "Business owners can manage their products" ON products;
CREATE POLICY "Business owners can manage their products"
  ON products FOR ALL
  USING (
    auth.uid() = (
      SELECT user_id FROM business_profiles
      WHERE id = business_id
    )
  );

-- ============================================================
-- H7: Leads — matched sellers can read leads assigned to them
-- ============================================================

DROP POLICY IF EXISTS "Matched sellers can view their leads" ON leads;
CREATE POLICY "Matched sellers can view their leads"
  ON leads FOR SELECT
  USING (auth.uid() = ANY(matched_providers));

-- ============================================================
-- M5: Reports — require authentication to submit a report
-- ============================================================

DROP POLICY IF EXISTS "Users can create reports" ON reports;
DROP POLICY IF EXISTS "Authenticated users can create reports" ON reports;
CREATE POLICY "Authenticated users can create reports"
  ON reports FOR INSERT
  WITH CHECK (auth.uid() IS NOT NULL);

-- ============================================================
-- M6: Performance indexes
-- ============================================================

CREATE INDEX IF NOT EXISTS idx_listings_published_at
  ON listings(published_at DESC NULLS LAST);

CREATE INDEX IF NOT EXISTS idx_listings_city_status_featured
  ON listings(city, status, is_featured);
