-- Fix service_packages column mismatch
-- 001_initial_schema.sql created: service_name, what_included, category
-- App code queries: name, what_is_included, service_type, tier, original_price, is_most_booked

ALTER TABLE service_packages
  RENAME COLUMN service_name TO name;

ALTER TABLE service_packages
  RENAME COLUMN what_included TO what_is_included;

-- category → service_type rename (only if category exists and service_type does not)
DO $$
BEGIN
  IF EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'service_packages' AND column_name = 'category'
  ) AND NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'service_packages' AND column_name = 'service_type'
  ) THEN
    ALTER TABLE service_packages RENAME COLUMN category TO service_type;
  END IF;
END$$;

ALTER TABLE service_packages
  ADD COLUMN IF NOT EXISTS service_type  varchar(100),
  ADD COLUMN IF NOT EXISTS tier          varchar(50)    DEFAULT 'standard',
  ADD COLUMN IF NOT EXISTS original_price decimal(10,2),
  ADD COLUMN IF NOT EXISTS is_most_booked boolean       DEFAULT false,
  ADD COLUMN IF NOT EXISTS display_order  int           DEFAULT 0;

-- Verify:
-- SELECT name, what_is_included, service_type, tier, original_price, is_most_booked
-- FROM service_packages LIMIT 1;
