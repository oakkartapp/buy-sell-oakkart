-- Add public contact phone to service_providers.
-- Listings already store whatsapp directly; service providers need the same pattern
-- because the users table has RLS (users can only read their own row), making a
-- join unworkable for public-facing server queries.
ALTER TABLE service_providers
  ADD COLUMN IF NOT EXISTS contact_whatsapp varchar(15);
