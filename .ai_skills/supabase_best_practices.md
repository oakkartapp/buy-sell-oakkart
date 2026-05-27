# Skill: Supabase Best Practices — Oakkart
**PostgreSQL + RLS + Auth patterns**

---

## Security Rules (Never Break These)

```sql
-- ALWAYS enable RLS on every table
ALTER TABLE listings ENABLE ROW LEVEL SECURITY;

-- Public read for listings
CREATE POLICY "Public can view active listings"
ON listings FOR SELECT
USING (status = 'active');

-- Owners can update their own
CREATE POLICY "Sellers can update own listings"
ON listings FOR UPDATE
USING (auth.uid() = seller_id);
```

---

## Query Performance Rules

```typescript
// ✅ Select only needed columns
.select('id, title, price, photos, city')

// ✅ Always add .limit() to list queries
.limit(24)

// ✅ Use .single() when expecting one row
.eq('id', id).single()

// ✅ Indexes for frequently filtered columns
-- In migration:
CREATE INDEX idx_listings_city ON listings(city);
CREATE INDEX idx_listings_status ON listings(status);
CREATE INDEX idx_listings_category ON listings(category);
CREATE INDEX idx_listings_featured ON listings(is_featured);

// ❌ Never N+1 queries — use joins
// Bad: loop + getSeller() per listing
// Good: .select('*, seller_profiles(display_name, is_verified)')
```

---

## Storage (Images)

```typescript
// Upload
const { data } = await supabase.storage
  .from('listing-images')
  .upload(`${userId}/${listingId}/${filename}`, file)

// Get public URL
const { data: { publicUrl } } = supabase.storage
  .from('listing-images')
  .getPublicUrl(path)
```

---

## Database Functions (RPC)

```sql
-- Increment views atomically
CREATE OR REPLACE FUNCTION increment_views(listing_id UUID)
RETURNS void AS $$
  UPDATE listings SET views_count = views_count + 1 
  WHERE id = listing_id;
$$ LANGUAGE sql SECURITY DEFINER;
```
