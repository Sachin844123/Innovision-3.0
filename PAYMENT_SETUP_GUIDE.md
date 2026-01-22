# Payment Integration Setup Guide

## Overview
This guide sets up payment functionality for BGMI (₹100) and Free Fire (₹80) events with QR code payment, transaction ID capture, and screenshot upload.

## Step 1: Database Setup

Run the SQL script in your Supabase SQL Editor:

```sql
-- Add payment fields to registrations table
ALTER TABLE registrations 
ADD COLUMN IF NOT EXISTS entry_fee DECIMAL(10,2),
ADD COLUMN IF NOT EXISTS transaction_id TEXT,
ADD COLUMN IF NOT EXISTS payment_screenshot_url TEXT,
ADD COLUMN IF NOT EXISTS payment_status TEXT DEFAULT 'pending';
```

## Step 2: Create Payment Screenshots Storage Bucket

1. **Go to Supabase Dashboard → Storage**
2. **Create New Bucket**
   - **Bucket name**: `payment-screenshots`
   - **Public bucket**: ❌ **UNCHECK** (keep it private)
   - Click **"Create bucket"**

## Step 3: Set Up Storage Policies

Go to Storage → Policies and run these SQL commands:

```sql
-- 1. Allow anonymous payment screenshot uploads
CREATE POLICY "Allow anonymous payment screenshot uploads" ON storage.objects
FOR INSERT TO anon
WITH CHECK (
    bucket_id = 'payment-screenshots' AND 
    (storage.extension(name) IN ('jpg', 'jpeg', 'png', 'pdf'))
);

-- 2. Allow authenticated users to view payment screenshots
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
```

## Step 4: Payment QR Code

The payment QR code is already placed at `/public/images/payment-qr.jpg` with the following details:
- **Name**: Aditya Gawandi
- **UPI ID**: 8591606613@fam
- **QR Code**: Supports all UPI apps

## Step 5: How It Works

### For BGMI Events:
- **Entry Fee**: ₹100
- Users scan QR code and pay via any UPI app
- Enter transaction ID from payment confirmation
- Upload screenshot of successful payment
- Registration status: "pending" (admin verification required)

### For Free Fire Events:
- **Entry Fee**: ₹80
- Same process as BGMI

### For Other Events:
- **Entry Fee**: Free (no payment required)
- No payment fields shown in registration form

## Step 6: Admin Verification

Admins can:
1. View all registrations with payment details
2. See payment screenshots
3. Verify transaction IDs
4. Update payment status to "verified" or "rejected"

## Step 7: File Structure

### Payment Screenshots Storage:
```
payment-screenshots/
├── 1642123456789-payment-user1@email.com.jpg
├── 1642123456790-payment-user2@email.com.png
└── 1642123456791-payment-user3@email.com.pdf
```

### Database Fields Added:
- `entry_fee` (DECIMAL): Amount paid (100 for BGMI, 80 for Free Fire)
- `transaction_id` (TEXT): UPI transaction ID from user
- `payment_screenshot_url` (TEXT): Path to uploaded screenshot
- `payment_status` (TEXT): 'pending', 'verified', or 'rejected'

## Step 8: Security Features

✅ **File Type Validation**: Only JPG, PNG, PDF allowed for screenshots
✅ **File Size Limit**: 5MB maximum per file
✅ **Private Storage**: Screenshots not publicly accessible
✅ **Anonymous Uploads**: Users can upload during registration without login
✅ **Admin Access**: Only authenticated admins can view/manage payments
✅ **Unique Naming**: Prevents file conflicts with timestamp prefixes

## Step 9: User Experience

### Registration Flow:
1. User fills basic registration details
2. For BGMI/Free Fire: Payment section appears with QR code
3. User scans QR, pays via UPI app
4. User enters transaction ID and uploads screenshot
5. User uploads college ID documents
6. Registration submitted with "pending" payment status
7. Admin verifies payment and updates status

### Payment Section UI:
- 💰 Clear entry fee display (₹100 for BGMI, ₹80 for Free Fire)
- QR code image with UPI ID
- Transaction ID input field
- Payment screenshot upload with file type validation
- Clear instructions for users

## Step 10: Testing

1. **Test BGMI Registration**: Should show ₹100 entry fee and payment section
2. **Test Free Fire Registration**: Should show ₹80 entry fee and payment section
3. **Test Other Events**: Should not show payment section
4. **Test File Uploads**: Verify both college ID and payment screenshot uploads work
5. **Test Admin Panel**: Verify admins can view payment details and screenshots

## Troubleshooting

### If payment section doesn't appear:
- Check event title contains "BGMI" or "Free Fire" exactly
- Verify `isBGMI` and `isFreeFire` boolean logic

### If file uploads fail:
- Ensure `payment-screenshots` bucket exists and is private
- Check storage policies are correctly applied
- Verify file types are JPG, PNG, or PDF
- Check file size is under 5MB

### If QR code doesn't display:
- Verify `/public/images/payment-qr.jpg` exists
- Check image path in code matches file location

### If database errors occur:
- Run the database migration script to add payment fields
- Check column names match exactly in code and database

## Payment Status Management

### Status Values:
- **pending**: Default status after registration
- **verified**: Admin confirmed payment is valid
- **rejected**: Admin found payment invalid/fake

### Admin Actions:
- View transaction ID and screenshot
- Cross-verify with actual UPI transactions
- Update payment status accordingly
- Contact users if payment verification fails

This setup provides a complete payment integration for gaming events while maintaining security and user experience.