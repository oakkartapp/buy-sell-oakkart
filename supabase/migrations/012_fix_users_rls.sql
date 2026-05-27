-- Fix 1: phone was NOT NULL but email-only signups have no phone
ALTER TABLE users ALTER COLUMN phone DROP NOT NULL;

-- Fix 2: INSERT policy was missing entirely — root cause of silent upsert failures
CREATE POLICY "Users insert own row"
  ON users FOR INSERT
  TO authenticated
  WITH CHECK (auth.uid() = id);

-- Fix 3: UPDATE policy existed without WITH CHECK — tighten it
DROP POLICY IF EXISTS "Users can update their own profile" ON users;
CREATE POLICY "Users can update their own profile"
  ON users FOR UPDATE
  TO authenticated
  USING (auth.uid() = id)
  WITH CHECK (auth.uid() = id);
