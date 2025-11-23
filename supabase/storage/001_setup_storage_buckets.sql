-- Storage Setup: Create Storage Buckets for TrimGo
-- Description: Creates storage buckets with RLS policies for images and files
-- Run this in your Supabase SQL Editor

-- ============================================================================
-- 1. CREATE STORAGE BUCKETS
-- ============================================================================

-- User avatars bucket
INSERT INTO storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
VALUES (
  'avatars',
  'avatars',
  true, -- Public bucket (avatars can be viewed by anyone)
  5242880, -- 5MB limit
  ARRAY['image/jpeg', 'image/png', 'image/webp']
)
ON CONFLICT (id) DO NOTHING;

-- Barber avatars bucket
INSERT INTO storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
VALUES (
  'barber-avatars',
  'barber-avatars',
  true, -- Public bucket (barber avatars are public)
  5242880, -- 5MB limit
  ARRAY['image/jpeg', 'image/png', 'image/webp']
)
ON CONFLICT (id) DO NOTHING;

-- Barber gallery photos bucket
INSERT INTO storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
VALUES (
  'barber-gallery',
  'barber-gallery',
  true, -- Public bucket (gallery photos are public)
  10485760, -- 10MB limit (higher for gallery photos)
  ARRAY['image/jpeg', 'image/png', 'image/webp']
)
ON CONFLICT (id) DO NOTHING;

-- Review photos bucket
INSERT INTO storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
VALUES (
  'review-photos',
  'review-photos',
  true, -- Public bucket (review photos are public)
  10485760, -- 10MB limit
  ARRAY['image/jpeg', 'image/png', 'image/webp']
)
ON CONFLICT (id) DO NOTHING;

-- QR codes bucket
INSERT INTO storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
VALUES (
  'qr-codes',
  'qr-codes',
  true, -- Public bucket (QR codes need to be accessible)
  1048576, -- 1MB limit (QR codes are small)
  ARRAY['image/png', 'image/svg+xml']
)
ON CONFLICT (id) DO NOTHING;

-- ============================================================================
-- 2. ROW LEVEL SECURITY (RLS) POLICIES
-- ============================================================================

-- ============================================================================
-- AVATARS BUCKET POLICIES
-- ============================================================================

-- Policy: Anyone can view avatars (public read)
CREATE POLICY "Public can view avatars"
ON storage.objects FOR SELECT
USING (bucket_id = 'avatars');

-- Policy: Users can upload their own avatar
CREATE POLICY "Users can upload own avatar"
ON storage.objects FOR INSERT
WITH CHECK (
  bucket_id = 'avatars' 
  AND (storage.foldername(name))[1] = auth.uid()::text
);

-- Policy: Users can update their own avatar
CREATE POLICY "Users can update own avatar"
ON storage.objects FOR UPDATE
USING (
  bucket_id = 'avatars' 
  AND (storage.foldername(name))[1] = auth.uid()::text
);

-- Policy: Users can delete their own avatar
CREATE POLICY "Users can delete own avatar"
ON storage.objects FOR DELETE
USING (
  bucket_id = 'avatars' 
  AND (storage.foldername(name))[1] = auth.uid()::text
);

-- ============================================================================
-- BARBER AVATARS BUCKET POLICIES
-- ============================================================================

-- Policy: Anyone can view barber avatars (public read)
CREATE POLICY "Public can view barber avatars"
ON storage.objects FOR SELECT
USING (bucket_id = 'barber-avatars');

-- Policy: Barbers can upload their own avatar
CREATE POLICY "Barbers can upload own avatar"
ON storage.objects FOR INSERT
WITH CHECK (
  bucket_id = 'barber-avatars'
  AND EXISTS (
    SELECT 1 FROM public.barbers
    WHERE barbers.user_id = auth.uid()
    AND (storage.foldername(name))[1] = barbers.id::text
  )
);

-- Policy: Barbers can update their own avatar
CREATE POLICY "Barbers can update own avatar"
ON storage.objects FOR UPDATE
USING (
  bucket_id = 'barber-avatars'
  AND EXISTS (
    SELECT 1 FROM public.barbers
    WHERE barbers.user_id = auth.uid()
    AND (storage.foldername(name))[1] = barbers.id::text
  )
);

-- Policy: Barbers can delete their own avatar
CREATE POLICY "Barbers can delete own avatar"
ON storage.objects FOR DELETE
USING (
  bucket_id = 'barber-avatars'
  AND EXISTS (
    SELECT 1 FROM public.barbers
    WHERE barbers.user_id = auth.uid()
    AND (storage.foldername(name))[1] = barbers.id::text
  )
);

-- ============================================================================
-- BARBER GALLERY BUCKET POLICIES
-- ============================================================================

-- Policy: Anyone can view gallery photos (public read)
CREATE POLICY "Public can view gallery photos"
ON storage.objects FOR SELECT
USING (bucket_id = 'barber-gallery');

-- Policy: Barbers can upload to their own gallery
CREATE POLICY "Barbers can upload gallery photos"
ON storage.objects FOR INSERT
WITH CHECK (
  bucket_id = 'barber-gallery'
  AND EXISTS (
    SELECT 1 FROM public.barbers
    WHERE barbers.user_id = auth.uid()
    AND (storage.foldername(name))[1] = barbers.id::text
  )
);

-- Policy: Barbers can update their own gallery photos
CREATE POLICY "Barbers can update gallery photos"
ON storage.objects FOR UPDATE
USING (
  bucket_id = 'barber-gallery'
  AND EXISTS (
    SELECT 1 FROM public.barbers
    WHERE barbers.user_id = auth.uid()
    AND (storage.foldername(name))[1] = barbers.id::text
  )
);

-- Policy: Barbers can delete their own gallery photos
CREATE POLICY "Barbers can delete gallery photos"
ON storage.objects FOR DELETE
USING (
  bucket_id = 'barber-gallery'
  AND EXISTS (
    SELECT 1 FROM public.barbers
    WHERE barbers.user_id = auth.uid()
    AND (storage.foldername(name))[1] = barbers.id::text
  )
);

-- ============================================================================
-- REVIEW PHOTOS BUCKET POLICIES
-- ============================================================================

-- Policy: Anyone can view review photos (public read)
CREATE POLICY "Public can view review photos"
ON storage.objects FOR SELECT
USING (bucket_id = 'review-photos');

-- Policy: Users can upload review photos for their own reviews
CREATE POLICY "Users can upload review photos"
ON storage.objects FOR INSERT
WITH CHECK (
  bucket_id = 'review-photos'
  AND EXISTS (
    SELECT 1 FROM public.reviews
    WHERE reviews.user_id = auth.uid()
    AND (storage.foldername(name))[1] = reviews.id::text
  )
);

-- Policy: Users can update their own review photos
CREATE POLICY "Users can update review photos"
ON storage.objects FOR UPDATE
USING (
  bucket_id = 'review-photos'
  AND EXISTS (
    SELECT 1 FROM public.reviews
    WHERE reviews.user_id = auth.uid()
    AND (storage.foldername(name))[1] = reviews.id::text
  )
);

-- Policy: Users can delete their own review photos
CREATE POLICY "Users can delete review photos"
ON storage.objects FOR DELETE
USING (
  bucket_id = 'review-photos'
  AND EXISTS (
    SELECT 1 FROM public.reviews
    WHERE reviews.user_id = auth.uid()
    AND (storage.foldername(name))[1] = reviews.id::text
  )
);

-- ============================================================================
-- QR CODES BUCKET POLICIES
-- ============================================================================

-- Policy: Anyone can view QR codes (public read)
CREATE POLICY "Public can view QR codes"
ON storage.objects FOR SELECT
USING (bucket_id = 'qr-codes');

-- Policy: System/Barbers can upload QR codes
-- Note: This might need service role key for automated QR generation
CREATE POLICY "Barbers can upload QR codes"
ON storage.objects FOR INSERT
WITH CHECK (
  bucket_id = 'qr-codes'
  AND EXISTS (
    SELECT 1 FROM public.barbers
    WHERE barbers.user_id = auth.uid()
    AND (storage.foldername(name))[1] = barbers.id::text
  )
);

-- Policy: Barbers can update their own QR codes
CREATE POLICY "Barbers can update QR codes"
ON storage.objects FOR UPDATE
USING (
  bucket_id = 'qr-codes'
  AND EXISTS (
    SELECT 1 FROM public.barbers
    WHERE barbers.user_id = auth.uid()
    AND (storage.foldername(name))[1] = barbers.id::text
  )
);

-- Policy: Barbers can delete their own QR codes
CREATE POLICY "Barbers can delete QR codes"
ON storage.objects FOR DELETE
USING (
  bucket_id = 'qr-codes'
  AND EXISTS (
    SELECT 1 FROM public.barbers
    WHERE barbers.user_id = auth.uid()
    AND (storage.foldername(name))[1] = barbers.id::text
  )
);

-- ============================================================================
-- VERIFICATION
-- ============================================================================

-- Check buckets were created
-- SELECT * FROM storage.buckets WHERE id IN ('avatars', 'barber-avatars', 'barber-gallery', 'review-photos', 'qr-codes');

-- Check policies were created
-- SELECT * FROM pg_policies WHERE tablename = 'objects' AND schemaname = 'storage';

