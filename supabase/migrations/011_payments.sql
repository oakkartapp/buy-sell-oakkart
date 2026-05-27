-- Subscriptions table
CREATE TABLE IF NOT EXISTS subscriptions (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  profile_type varchar(20) NOT NULL, -- 'seller' | 'provider' | 'business'
  plan varchar(20) NOT NULL,         -- 'basic' | 'pro' | 'premium'
  status varchar(20) DEFAULT 'active', -- 'active' | 'expired' | 'cancelled'
  razorpay_subscription_id varchar(200),
  razorpay_payment_id varchar(200),
  amount_paid int NOT NULL, -- in paise
  started_at timestamptz DEFAULT now(),
  expires_at timestamptz NOT NULL,
  created_at timestamptz DEFAULT now()
);

ALTER TABLE subscriptions ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users read own subscriptions"
  ON subscriptions FOR SELECT
  USING (auth.uid() = user_id);

CREATE POLICY "Users insert own subscriptions"
  ON subscriptions FOR INSERT
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Admins manage subscriptions"
  ON subscriptions FOR ALL
  USING (
    auth.uid() IN (SELECT id FROM users WHERE user_type = 'admin')
  );

-- Orders table (one-time payments)
CREATE TABLE IF NOT EXISTS orders (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES users(id),
  order_type varchar(50) NOT NULL,    -- 'featured_listing' | 'subscription'
  reference_id uuid,                  -- listing_id or subscription_id
  razorpay_order_id varchar(200) UNIQUE,
  razorpay_payment_id varchar(200),
  amount int NOT NULL,                -- in paise
  currency varchar(3) DEFAULT 'INR',
  status varchar(20) DEFAULT 'created', -- 'created' | 'paid' | 'failed' | 'refunded'
  metadata jsonb DEFAULT '{}',
  created_at timestamptz DEFAULT now(),
  paid_at timestamptz
);

ALTER TABLE orders ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users read own orders"
  ON orders FOR SELECT
  USING (auth.uid() = user_id);

CREATE POLICY "Users insert own orders"
  ON orders FOR INSERT
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users update own orders"
  ON orders FOR UPDATE
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Admins manage orders"
  ON orders FOR ALL
  USING (
    auth.uid() IN (SELECT id FROM users WHERE user_type = 'admin')
  );

-- Add subscription_expires_at to profiles if not already present
ALTER TABLE seller_profiles
  ADD COLUMN IF NOT EXISTS subscription_expires_at timestamptz;

ALTER TABLE service_providers
  ADD COLUMN IF NOT EXISTS subscription_expires_at timestamptz;

ALTER TABLE business_profiles
  ADD COLUMN IF NOT EXISTS subscription_expires_at timestamptz;

-- Add is_featured and featured_until to listings if not already present
ALTER TABLE listings
  ADD COLUMN IF NOT EXISTS is_featured boolean DEFAULT false;

ALTER TABLE listings
  ADD COLUMN IF NOT EXISTS featured_until timestamptz;

-- Add requires_review flag for admin flagging
ALTER TABLE listings
  ADD COLUMN IF NOT EXISTS requires_review boolean DEFAULT false;

-- Performance indexes
CREATE INDEX IF NOT EXISTS idx_orders_user_id ON orders(user_id);
CREATE INDEX IF NOT EXISTS idx_orders_razorpay_order_id ON orders(razorpay_order_id);
CREATE INDEX IF NOT EXISTS idx_subscriptions_user_id ON subscriptions(user_id);
CREATE INDEX IF NOT EXISTS idx_listings_status ON listings(status);
CREATE INDEX IF NOT EXISTS idx_listings_requires_review ON listings(requires_review) WHERE requires_review = true;
