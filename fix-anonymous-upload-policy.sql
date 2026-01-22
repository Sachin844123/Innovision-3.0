-- ============================================
-- ALLOW ANONYMOUS UPLOADS FOR PUBLIC REGISTRATION
-- ============================================
-- This allows users to upload college IDs during registration
-- without requiring them to create an account first

-- 1. Allow anonymous PDF uploads (INSERT)
CREATE POLICY "Allow anonymous PDF uploads" ON storage.objects
FOR INSERT TO anon
WITH CHECK (
    bucket_id = 'college-ids' AND 
    (storage.extension(name) = 'pdf')
);

-- 2. Keep authenticated access for admin viewing
CREATE POLICY "Allow authenticated users to view PDF files" ON storage.objects
FOR SELECT TO authenticated
USING (
    bucket_id = 'college-ids' AND 
    (storage.extension(name) = 'pdf')
);

-- 3. Allow authenticated updates (for admins)
CREATE POLICY "Allow authenticated PDF updates" ON storage.objects
FOR UPDATE TO authenticated
USING (
    bucket_id = 'college-ids' AND 
    (storage.extension(name) = 'pdf')
)
WITH CHECK (
    bucket_id = 'college-ids' AND 
    (storage.extension(name) = 'pdf')
);

-- 4. Allow authenticated deletes (for admins)
CREATE POLICY "Allow authenticated PDF deletes" ON storage.objects
FOR DELETE TO authenticated
USING (
    bucket_id = 'college-ids' AND 
    (storage.extension(name) = 'pdf')
);

