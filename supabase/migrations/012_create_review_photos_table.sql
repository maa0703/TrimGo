-- Migration: Create review_photos table
-- Description: Photos attached to reviews
-- Run this in your Supabase SQL Editor

-- Create review_photos table
CREATE TABLE IF NOT EXISTS public.review_photos (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  review_id UUID NOT NULL REFERENCES public.reviews(id) ON DELETE CASCADE,
  image_url TEXT NOT NULL,
  display_order INTEGER DEFAULT 0,
  created_at TIMESTAMPTZ DEFAULT NOW() NOT NULL
);

-- Create indexes
CREATE INDEX IF NOT EXISTS idx_review_photos_review_id ON public.review_photos(review_id);
CREATE INDEX IF NOT EXISTS idx_review_photos_order ON public.review_photos(review_id, display_order);

-- Enable Row Level Security (RLS)
ALTER TABLE public.review_photos ENABLE ROW LEVEL SECURITY;

-- Create RLS policies
-- Policy: Everyone can read review photos
CREATE POLICY "Public can read review photos"
  ON public.review_photos
  FOR SELECT
  USING (true);

-- Policy: Users can manage photos for their own reviews
CREATE POLICY "Users can manage own review photos"
  ON public.review_photos
  FOR ALL
  USING (
    EXISTS (
      SELECT 1 FROM public.reviews
      WHERE reviews.id = review_photos.review_id
      AND reviews.user_id = auth.uid()
    )
  )
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM public.reviews
      WHERE reviews.id = review_photos.review_id
      AND reviews.user_id = auth.uid()
    )
  );

-- Add comment
COMMENT ON TABLE public.review_photos IS 'Photos attached to reviews';

