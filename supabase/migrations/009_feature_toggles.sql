-- 009_feature_toggles.sql
-- Admin-controlled feature toggles stored in DB.
-- No redeployment needed to toggle modules.

CREATE TABLE site_settings (
  key         varchar(100) PRIMARY KEY,
  value       jsonb        NOT NULL,
  description text,
  updated_at  timestamptz  DEFAULT now(),
  updated_by  uuid         REFERENCES users(id)
);

ALTER TABLE site_settings ENABLE ROW LEVEL SECURITY;

-- Admin can do everything
CREATE POLICY "Admin manages settings"
  ON site_settings FOR ALL
  USING (
    auth.uid() IN (
      SELECT id FROM users WHERE user_type = 'admin'
    )
  )
  WITH CHECK (
    auth.uid() IN (
      SELECT id FROM users WHERE user_type = 'admin'
    )
  );

-- Everyone can read (needed by middleware + server components)
CREATE POLICY "Public reads settings"
  ON site_settings FOR SELECT
  USING (true);

-- Seed defaults: business starts hidden, market + services live
INSERT INTO site_settings (key, value, description)
VALUES
  (
    'modules',
    '{"market": true, "services": true, "business": false}',
    'Controls which platform sections are visible to users'
  ),
  (
    'maintenance',
    '{"enabled": false, "message": ""}',
    'Global maintenance mode'
  )
ON CONFLICT (key) DO NOTHING;
