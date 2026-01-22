-- ============================================
-- FIX STORAGE POLICIES FOR COLLEGE-IDS BUCKET
-- ============================================
-- Run these in Supabase Dashboard → Storage → Policies

-- 1. Allow authenticated PDF uploads only (INSERT)
CREATE POLICY "Allow authenticated PDF uploads only" ON storage.objects
FOR INSERT TO authenticated
WITH CHECK (
    bucket_id = 'college-ids' AND 
    (storage.extension(name) = 'pdf')
);

-- 2. Allow authenticated users to view PDF files (SELECT)
CREATE POLICY "Allow authenticated users to view PDF files" ON storage.objects
FOR SELECT TO authenticated
USING (
    bucket_id = 'college-ids' AND 
    (storage.extension(name) = 'pdf')
);

-- 3. Allow authenticated PDF updates only (UPDATE)
CREATE POLICY "Allow authenticated PDF updates only" ON storage.objects
FOR UPDATE TO authenticated
USING (
    bucket_id = 'college-ids' AND 
    (storage.extension(name) = 'pdf')
)
WITH CHECK (
    bucket_id = 'college-ids' AND 
    (storage.extension(name) = 'pdf')
);

-- 4. Allow authenticated users to delete PDF files (DELETE)
CREATE POLICY "Allow authenticated users to delete PDF files" ON storage.objects
FOR DELETE TO authenticated
USING (
    bucket_id = 'college-ids' AND 
    (storage.extension(name) = 'pdf')
);

-- ============================================
-- ALTERNATIVE: If you want to allow anonymous uploads
-- (for public registration without login)
-- ============================================

-- If you need anonymous users to upload during registration,
-- replace 'authenticated' with 'anon' in the INSERT policy:

-- DROP POLICY IF EXISTS "Allow authenticated PDF uploads only" ON storage.objects;
-- CREATE POLICY "Allow anonymous PDF uploads only" ON storage.objects
-- FOR INSERT TO anon
-- WITH CHECK (
--     bucket_id = 'college-ids' AND 
--     (storage.extension(name) = 'pdf')
-- );