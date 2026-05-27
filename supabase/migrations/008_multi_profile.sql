-- ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
-- FIX 1: Add UNIQUE constraint to business_profiles
-- First remove any duplicate rows (keep earliest id)
-- ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

DELETE FROM business_profiles a
  USING business_profiles b
  WHERE a.id > b.id
  AND a.user_id = b.user_id;

ALTER TABLE business_profiles
  ADD CONSTRAINT business_profiles_user_id_key
  UNIQUE (user_id);

-- ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
-- FIX 2: Add supply_scope to business_profiles
-- Values: 'local' | 'regional' | 'pan_india' | 'international'
-- ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

ALTER TABLE business_profiles
  ADD COLUMN IF NOT EXISTS supply_scope varchar(50) DEFAULT 'pan_india';

-- ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
-- FIX 3: Add 'provider' to user_type if it's an enum
-- ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

DO $$
BEGIN
  IF EXISTS (
    SELECT 1 FROM pg_type WHERE typname = 'user_type_enum'
  ) THEN
    ALTER TYPE user_type_enum ADD VALUE IF NOT EXISTS 'provider';
  END IF;
END$$;

-- ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
-- FIX 4: Add has_* profile flags to users table
-- ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

ALTER TABLE users
  ADD COLUMN IF NOT EXISTS has_seller_profile   boolean DEFAULT false,
  ADD COLUMN IF NOT EXISTS has_provider_profile boolean DEFAULT false,
  ADD COLUMN IF NOT EXISTS has_business_profile boolean DEFAULT false;

-- Sync flags for any existing rows
UPDATE users u
  SET has_seller_profile = true
  WHERE EXISTS (
    SELECT 1 FROM seller_profiles sp WHERE sp.user_id = u.id
  );

UPDATE users u
  SET has_provider_profile = true
  WHERE EXISTS (
    SELECT 1 FROM service_providers sv WHERE sv.user_id = u.id
  );

UPDATE users u
  SET has_business_profile = true
  WHERE EXISTS (
    SELECT 1 FROM business_profiles bp WHERE bp.user_id = u.id
  );

-- ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
-- Triggers to keep has_* flags in sync on INSERT
-- ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

CREATE OR REPLACE FUNCTION sync_profile_flags()
RETURNS TRIGGER AS $$
BEGIN
  IF TG_TABLE_NAME = 'seller_profiles' THEN
    UPDATE users SET has_seller_profile = true WHERE id = NEW.user_id;
  ELSIF TG_TABLE_NAME = 'service_providers' THEN
    UPDATE users SET has_provider_profile = true WHERE id = NEW.user_id;
  ELSIF TG_TABLE_NAME = 'business_profiles' THEN
    UPDATE users SET has_business_profile = true WHERE id = NEW.user_id;
  END IF;
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

DROP TRIGGER IF EXISTS on_seller_profile_created ON seller_profiles;
CREATE TRIGGER on_seller_profile_created
  AFTER INSERT ON seller_profiles
  FOR EACH ROW EXECUTE FUNCTION sync_profile_flags();

DROP TRIGGER IF EXISTS on_provider_profile_created ON service_providers;
CREATE TRIGGER on_provider_profile_created
  AFTER INSERT ON service_providers
  FOR EACH ROW EXECUTE FUNCTION sync_profile_flags();

DROP TRIGGER IF EXISTS on_business_profile_created ON business_profiles;
CREATE TRIGGER on_business_profile_created
  AFTER INSERT ON business_profiles
  FOR EACH ROW EXECUTE FUNCTION sync_profile_flags();

-- ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
-- RLS for service_providers
-- ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

DROP POLICY IF EXISTS "Provider manages own profile" ON service_providers;
CREATE POLICY "Provider manages own profile"
  ON service_providers FOR ALL
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

DROP POLICY IF EXISTS "Public reads providers" ON service_providers;
CREATE POLICY "Public reads providers"
  ON service_providers FOR SELECT
  USING (true);

-- ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
-- RLS for service_packages
-- ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

DROP POLICY IF EXISTS "Provider manages own packages" ON service_packages;
CREATE POLICY "Provider manages own packages"
  ON service_packages FOR ALL
  USING (
    provider_id IN (
      SELECT id FROM service_providers WHERE user_id = auth.uid()
    )
  )
  WITH CHECK (
    provider_id IN (
      SELECT id FROM service_providers WHERE user_id = auth.uid()
    )
  );
