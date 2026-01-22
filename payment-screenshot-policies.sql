-- ============================================
-- PAYMENT SCREENSHOT STORAGE POLICIES
-- ============================================
-- Run these in Supabase Dashboard → Storage → Policies
-- IMPORTANT: First create 'payment-screenshots' bucket manually in Dashboard

-- 1. Allow anonymous payment screenshot uploads (INSERT)
CREATE POLICY "Allow anonymous payment screenshot uploads" ON storage.objects
FOR INSERT TO anon
WITH CHECK (
    bucket_id = 'payment-screenshots' AND 
    (storage.extension(name) IN ('jpg', 'jpeg', 'png', 'pdf'))
);

-- 2. Allow authenticated users to view payment screenshots (SELECT)
CREATE POLICY "Allow authenticated users to view payment screenshots" ON storage.objects
FOR SELECT TO authenticated
USING (
    bucket_id = 'payment-screenshots' AND 
    (storage.extension(name) IN ('jpg', 'jpeg', 'png', 'pdf'))
);

-- 3. Allow authenticated updates (for admins)
CREATE POLICY "Allow authenticated payment screenshot updates" ON storage.objects
FOR UPDATE TO authenticated
USING (
    bucket_id = 'payment-screenshots' AND 
    (storage.extension(name) IN ('jpg', 'jpeg', 'png', 'pdf'))
)
WITH CHECK (
    bucket_id = 'payment-screenshots' AND 
    (storage.extension(name) IN ('jpg', 'jpeg', 'png', 'pdf'))
);

-- 4. Allow authenticated deletes (for admins)
CREATE POLICY "Allow authenticated payment screenshot deletes" ON storage.objects
FOR DELETE TO authenticated
USING (
    bucket_id = 'payment-screenshots' AND 
    (storage.extension(name) IN ('jpg', 'jpeg', 'png', 'pdf'))
);

-- ============================================
-- MANUAL SETUP REQUIRED
-- ============================================
-- 1. Go to Supabase Dashboard → Storage
-- 2. Create new bucket: 'payment-screenshots'
-- 3. Set bucket as PRIVATE (not public)
-- 4. Run the above policies in SQL Editor
-- ============================================