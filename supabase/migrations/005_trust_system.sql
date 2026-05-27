-- ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
-- SECTION A: Add missing columns to users table
-- ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

ALTER TABLE users
  ADD COLUMN IF NOT EXISTS is_community_member boolean DEFAULT false,
  ADD COLUMN IF NOT EXISTS community_verified_at timestamptz;

-- Add last_active_at as alias for last_active (consistency)
ALTER TABLE users
  ADD COLUMN IF NOT EXISTS last_active_at timestamptz;

-- Sync existing last_active values
UPDATE users
  SET last_active_at = last_active
  WHERE last_active IS NOT NULL
  AND last_active_at IS NULL;

-- ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
-- SECTION B: Add missing columns to reports table
-- ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

-- Allow null listing_id for non-listing reports (e.g. community verification requests)
ALTER TABLE reports ALTER COLUMN listing_id DROP NOT NULL;

ALTER TABLE reports
  ADD COLUMN IF NOT EXISTS reporter_ip inet,
  ADD COLUMN IF NOT EXISTS evidence_text text,
  ADD COLUMN IF NOT EXISTS admin_note text,
  ADD COLUMN IF NOT EXISTS resolved_at timestamptz,
  ADD COLUMN IF NOT EXISTS resolved_by uuid REFERENCES users(id) ON DELETE SET NULL;

-- ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
-- SECTION C: Add missing columns to listings table
-- ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

ALTER TABLE listings
  ADD COLUMN IF NOT EXISTS posted_from_city varchar(100),
  ADD COLUMN IF NOT EXISTS whatsapp_clicks int DEFAULT 0,
  ADD COLUMN IF NOT EXISTS complaint_count int DEFAULT 0;

-- ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
-- SECTION D: Add is_verified to seller_profiles
-- Fixes RLS-blocked join issue on public pages.
-- Public pages read from seller_profiles (public)
-- instead of users (RLS-restricted).
-- ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

ALTER TABLE seller_profiles
  ADD COLUMN IF NOT EXISTS is_verified boolean DEFAULT false,
  ADD COLUMN IF NOT EXISTS is_community_verified boolean DEFAULT false;

-- Sync existing verified status from users
UPDATE seller_profiles sp
  SET is_verified = u.is_verified
  FROM users u
  WHERE sp.user_id = u.id
  AND u.is_verified = true;

-- Trigger: keep seller_profiles.is_verified in sync when users.is_verified changes
CREATE OR REPLACE FUNCTION sync_seller_verified()
RETURNS TRIGGER AS $$
BEGIN
  UPDATE seller_profiles
    SET is_verified = NEW.is_verified
    WHERE user_id = NEW.id;
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

DROP TRIGGER IF EXISTS on_user_verified_sync ON users;
CREATE TRIGGER on_user_verified_sync
  AFTER UPDATE OF is_verified ON users
  FOR EACH ROW
  WHEN (OLD.is_verified IS DISTINCT FROM NEW.is_verified)
  EXECUTE FUNCTION sync_seller_verified();

-- ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
-- SECTION E: New tables
-- ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

-- User sessions (admin fraud detection only)
CREATE TABLE IF NOT EXISTS user_sessions (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid REFERENCES users(id) ON DELETE CASCADE,
  ip_address inet,
  user_agent text,
  device_type varchar(20),
  approx_city varchar(100),
  action varchar(50),
  created_at timestamptz DEFAULT now()
);

ALTER TABLE user_sessions ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Admin reads sessions" ON user_sessions;
CREATE POLICY "Admin reads sessions"
  ON user_sessions FOR SELECT
  USING (
    auth.uid() IN (SELECT id FROM users WHERE user_type = 'admin')
  );

DROP POLICY IF EXISTS "System inserts sessions" ON user_sessions;
CREATE POLICY "System inserts sessions"
  ON user_sessions FOR INSERT
  WITH CHECK (true);

CREATE INDEX IF NOT EXISTS idx_sessions_user ON user_sessions(user_id);
CREATE INDEX IF NOT EXISTS idx_sessions_ip ON user_sessions(ip_address);
CREATE INDEX IF NOT EXISTS idx_sessions_created ON user_sessions(created_at DESC);

-- Trust scores per user
CREATE TABLE IF NOT EXISTS trust_scores (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid REFERENCES users(id) ON DELETE CASCADE UNIQUE,
  verification_level smallint DEFAULT 0,
  phone_verified boolean DEFAULT true,
  whatsapp_verified boolean DEFAULT false,
  email_verified boolean DEFAULT false,
  community_verified boolean DEFAULT false,
  gst_verified boolean DEFAULT false,
  id_verified boolean DEFAULT false,
  total_listings_posted int DEFAULT 0,
  total_reports_received int DEFAULT 0,
  risk_score smallint DEFAULT 0,
  risk_flags text[] DEFAULT '{}',
  is_flagged boolean DEFAULT false,
  is_banned boolean DEFAULT false,
  ban_reason text,
  banned_at timestamptz,
  velocity_violations int DEFAULT 0,
  updated_at timestamptz DEFAULT now(),
  created_at timestamptz DEFAULT now()
);

ALTER TABLE trust_scores ENABLE ROW LEVEL SECURITY;

-- Public can read basic trust info
DROP POLICY IF EXISTS "Public reads trust" ON trust_scores;
CREATE POLICY "Public reads trust"
  ON trust_scores FOR SELECT
  USING (true);

-- Only admin can write
DROP POLICY IF EXISTS "Admin manages trust" ON trust_scores;
CREATE POLICY "Admin manages trust"
  ON trust_scores FOR ALL
  USING (
    auth.uid() IN (SELECT id FROM users WHERE user_type = 'admin')
  );

-- System can insert (for trigger)
DROP POLICY IF EXISTS "System inserts trust" ON trust_scores;
CREATE POLICY "System inserts trust"
  ON trust_scores FOR INSERT
  WITH CHECK (true);

-- Listing fraud flags
CREATE TABLE IF NOT EXISTS listing_flags (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  listing_id uuid REFERENCES listings(id) ON DELETE CASCADE UNIQUE,
  has_scam_keywords boolean DEFAULT false,
  matched_scam_keywords text[] DEFAULT '{}',
  has_suspicious_price boolean DEFAULT false,
  price_deviation_pct decimal(5,2),
  velocity_flag boolean DEFAULT false,
  seller_post_velocity int DEFAULT 0,
  requires_review boolean DEFAULT false,
  review_reason text,
  reviewed_by uuid REFERENCES users(id),
  reviewed_at timestamptz,
  review_action varchar(50),
  created_at timestamptz DEFAULT now()
);

ALTER TABLE listing_flags ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Admin manages flags" ON listing_flags;
CREATE POLICY "Admin manages flags"
  ON listing_flags FOR ALL
  USING (
    auth.uid() IN (SELECT id FROM users WHERE user_type = 'admin')
  );

DROP POLICY IF EXISTS "System inserts flags" ON listing_flags;
CREATE POLICY "System inserts flags"
  ON listing_flags FOR INSERT
  WITH CHECK (true);

-- ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
-- SECTION F: Database functions
-- ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

-- Auto-create trust_score when user row created
CREATE OR REPLACE FUNCTION create_trust_score()
RETURNS TRIGGER AS $$
BEGIN
  INSERT INTO trust_scores (user_id, phone_verified)
  VALUES (NEW.id, true)
  ON CONFLICT (user_id) DO NOTHING;
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

DROP TRIGGER IF EXISTS on_user_created_trust ON users;
CREATE TRIGGER on_user_created_trust
  AFTER INSERT ON users
  FOR EACH ROW
  EXECUTE FUNCTION create_trust_score();

-- Create trust scores for all existing users
INSERT INTO trust_scores (user_id, phone_verified)
  SELECT id, true FROM users
  ON CONFLICT (user_id) DO NOTHING;

-- Track WhatsApp clicks (public callable)
CREATE OR REPLACE FUNCTION increment_whatsapp_clicks(listing_id UUID)
RETURNS void
LANGUAGE sql
SECURITY DEFINER
AS $$
  UPDATE listings
  SET whatsapp_clicks = COALESCE(whatsapp_clicks, 0) + 1
  WHERE id = listing_id;
$$;

GRANT EXECUTE ON FUNCTION increment_whatsapp_clicks(UUID) TO anon;
GRANT EXECUTE ON FUNCTION increment_whatsapp_clicks(UUID) TO authenticated;

-- Check how many listings user posted in 24h
CREATE OR REPLACE FUNCTION check_post_velocity(p_user_id UUID)
RETURNS int
LANGUAGE sql
SECURITY DEFINER
AS $$
  SELECT COUNT(*)::int
  FROM listings
  WHERE seller_id = p_user_id
  AND created_at > NOW() - INTERVAL '24 hours'
  AND status != 'expired';
$$;

GRANT EXECUTE ON FUNCTION check_post_velocity(UUID) TO authenticated;

-- Safely increment seller's lifetime report counter
CREATE OR REPLACE FUNCTION increment_seller_reports(p_user_id UUID)
RETURNS void
LANGUAGE sql
SECURITY DEFINER
AS $$
  UPDATE trust_scores
  SET total_reports_received = COALESCE(total_reports_received, 0) + 1
  WHERE user_id = p_user_id;
$$;

GRANT EXECUTE ON FUNCTION increment_seller_reports(UUID) TO anon;
GRANT EXECUTE ON FUNCTION increment_seller_reports(UUID) TO authenticated;
