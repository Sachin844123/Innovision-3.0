-- ============================================
-- ADD PAYMENT FIELDS FOR BGMI AND FREE FIRE
-- ============================================
-- This script adds payment-related fields to the registrations table
-- Run this in your Supabase SQL Editor

-- Step 1: Add payment fields to registrations table
ALTER TABLE registrations 
ADD COLUMN IF NOT EXISTS entry_fee DECIMAL(10,2),
ADD COLUMN IF NOT EXISTS transaction_id TEXT,
ADD COLUMN IF NOT EXISTS payment_screenshot_url TEXT,
ADD COLUMN IF NOT EXISTS payment_status TEXT DEFAULT 'pending';

-- Step 2: Create payment_screenshots storage bucket (if not exists)
-- Note: This needs to be done manually in Supabase Dashboard → Storage
-- Bucket name: 'payment-screenshots'
-- Make it PRIVATE (not public)

-- Step 3: Verify the new columns were added
SELECT column_name, data_type, is_nullable 
FROM information_schema.columns 
WHERE table_name = 'registrations' 
AND column_name IN (
    'entry_fee', 
    'transaction_id',
    'payment_screenshot_url', 
    'payment_status'
)
ORDER BY column_name;

-- Step 4: Check updated table structure
SELECT 'UPDATED REGISTRATIONS TABLE WITH PAYMENT FIELDS:' as info;
SELECT column_name, data_type, is_nullable 
FROM information_schema.columns 
WHERE table_name = 'registrations' 
ORDER BY ordinal_position;

-- ============================================
-- PAYMENT STORAGE POLICIES (Run after creating bucket)
-- ============================================
-- Create these policies in Supabase Dashboard → Storage → Policies

-- 1. Allow anonymous payment screenshot uploads (INSERT)
-- CREATE POLICY "Allow anonymous payment screenshot uploads" ON storage.objects
-- FOR INSERT TO anon
-- WITH CHECK (
--     bucket_id = 'payment-screenshots' AND 
--     (storage.extension(name) IN ('jpg', 'jpeg', 'png', 'pdf'))
-- );

-- 2. Allow authenticated users to view payment screenshots (SELECT)
-- CREATE POLICY "Allow authenticated users to view payment screenshots" ON storage.objects
-- FOR SELECT TO authenticated
-- USING (
--     bucket_id = 'payment-screenshots' AND 
--     (storage.extension(name) IN ('jpg', 'jpeg', 'png', 'pdf'))
-- );

-- 3. Allow authenticated updates (for admins)
-- CREATE POLICY "Allow authenticated payment screenshot updates" ON storage.objects
-- FOR UPDATE TO authenticated
-- USING (
--     bucket_id = 'payment-screenshots' AND 
--     (storage.extension(name) IN ('jpg', 'jpeg', 'png', 'pdf'))
-- )
-- WITH CHECK (
--     bucket_id = 'payment-screenshots' AND 
--     (storage.extension(name) IN ('jpg', 'jpeg', 'png', 'pdf'))
-- );

-- 4. Allow authenticated deletes (for admins)
-- CREATE POLICY "Allow authenticated payment screenshot deletes" ON storage.objects
-- FOR DELETE TO authenticated
-- USING (
--     bucket_id = 'payment-screenshots' AND 
--     (storage.extension(name) IN ('jpg', 'jpeg', 'png', 'pdf'))
-- );

-- ============================================
-- NOTES
-- ============================================
-- Entry fees:
-- - BGMI: ₹100
-- - Free Fire: ₹80
-- - Other events: Free (entry_fee = 0 or NULL)
--
-- Payment status options:
-- - 'pending': Default status
-- - 'verified': Admin verified payment
-- - 'rejected': Payment rejected by admin
--
-- File types allowed for payment screenshots:
-- - JPG, JPEG, PNG, PDF
-- - Max file size: 5MB (enforced in frontend)
--
-- Manual setup required:
-- 1. Create 'payment-screenshots' bucket in Supabase Dashboard
-- 2. Set bucket as PRIVATE
-- 3. Add the storage policies listed above
-- ============================================

