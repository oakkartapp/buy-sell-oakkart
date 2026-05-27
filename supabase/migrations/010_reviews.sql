-- 010_reviews.sql
-- Trust Phase A: review enhancements + seller trust fields

-- ─── Schema additions ─────────────────────────────────────────────────────────

-- Add listing_id to reviews for context (nullable — reviews can exist without a listing)
ALTER TABLE reviews
  ADD COLUMN IF NOT EXISTS
    listing_id uuid REFERENCES listings(id) ON DELETE SET NULL;

-- Add trust / response fields to seller_profiles
ALTER TABLE seller_profiles
  ADD COLUMN IF NOT EXISTS response_time_hours decimal(5,2),
  ADD COLUMN IF NOT EXISTS total_transactions  int     NOT NULL DEFAULT 0,
  ADD COLUMN IF NOT EXISTS is_top_seller       boolean NOT NULL DEFAULT false;

-- ─── Indexes ──────────────────────────────────────────────────────────────────

-- Speeds up: trigger recalc, seller profile page review query
CREATE INDEX IF NOT EXISTS reviews_target_idx
  ON reviews(target_id, target_type);

-- Unique constraint: prevents duplicate reviews at DB level (race-condition safe)
-- Also covers the reviewer → target lookup in the duplicate-check query
CREATE UNIQUE INDEX IF NOT EXISTS reviews_unique_per_target
  ON reviews(reviewer_id, target_id, target_type);

-- ─── RLS ──────────────────────────────────────────────────────────────────────

ALTER TABLE reviews ENABLE ROW LEVEL SECURITY;

-- Anyone can read reviews
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_policies
    WHERE tablename = 'reviews' AND policyname = 'Public reads reviews'
  ) THEN
    CREATE POLICY "Public reads reviews"
      ON reviews FOR SELECT USING (true);
  END IF;
END$$;

-- Only authenticated users can insert their own reviews
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_policies
    WHERE tablename = 'reviews' AND policyname = 'Auth users write reviews'
  ) THEN
    CREATE POLICY "Auth users write reviews"
      ON reviews FOR INSERT
      TO authenticated
      WITH CHECK (auth.uid() = reviewer_id);
  END IF;
END$$;

-- Admins (service_role) can delete reviews for moderation
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_policies
    WHERE tablename = 'reviews' AND policyname = 'Service role deletes reviews'
  ) THEN
    CREATE POLICY "Service role deletes reviews"
      ON reviews FOR DELETE
      USING (auth.role() = 'service_role');
  END IF;
END$$;

-- ─── Trigger function ─────────────────────────────────────────────────────────

-- Recalculates seller stats after any review insert, update, or delete.
-- SECURITY DEFINER + explicit search_path prevents schema-injection attacks.
CREATE OR REPLACE FUNCTION update_seller_after_review()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_target_id uuid;
  avg_rating   decimal(3,2);
  total_reviews int;
BEGIN
  -- Resolve the affected seller's user_id from whichever row is available
  v_target_id := COALESCE(NEW.target_id, OLD.target_id)::uuid;

  SELECT
    COALESCE(AVG(rating), 0)::decimal(3,2),
    COUNT(*)::int
  INTO avg_rating, total_reviews
  FROM reviews
  WHERE target_id   = v_target_id::text
    AND target_type = 'seller';

  UPDATE seller_profiles
  SET
    rating        = CASE WHEN total_reviews > 0 THEN avg_rating ELSE NULL END,
    review_count  = total_reviews,
    is_top_seller = (total_reviews >= 10 AND avg_rating >= 4.5)
  WHERE user_id = v_target_id;

  RETURN COALESCE(NEW, OLD);
END;
$$;

-- ─── Triggers ─────────────────────────────────────────────────────────────────

DROP TRIGGER IF EXISTS on_review_insert  ON reviews;
DROP TRIGGER IF EXISTS on_review_update  ON reviews;
DROP TRIGGER IF EXISTS on_review_delete  ON reviews;
-- Legacy name from earlier iteration
DROP TRIGGER IF EXISTS on_review_created ON reviews;

CREATE TRIGGER on_review_insert
  AFTER INSERT ON reviews
  FOR EACH ROW
  WHEN (NEW.target_type = 'seller')
  EXECUTE FUNCTION update_seller_after_review();

CREATE TRIGGER on_review_update
  AFTER UPDATE OF rating ON reviews
  FOR EACH ROW
  WHEN (NEW.target_type = 'seller')
  EXECUTE FUNCTION update_seller_after_review();

CREATE TRIGGER on_review_delete
  AFTER DELETE ON reviews
  FOR EACH ROW
  WHEN (OLD.target_type = 'seller')
  EXECUTE FUNCTION update_seller_after_review();
