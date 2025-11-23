-- Migration: Create barber_gallery table
-- Description: Portfolio photos for barbers
-- Run this in your Supabase SQL Editor

-- Create barber_gallery table
CREATE TABLE IF NOT EXISTS public.barber_gallery (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  barber_id UUID NOT NULL REFERENCES public.barbers(id) ON DELETE CASCADE,
  image_url TEXT NOT NULL,
  caption TEXT,
  display_order INTEGER DEFAULT 0,
  created_at TIMESTAMPTZ DEFAULT NOW() NOT NULL
);

-- Create indexes
CREATE INDEX IF NOT EXISTS idx_barber_gallery_barber_id ON public.barber_gallery(barber_id);
CREATE INDEX IF NOT EXISTS idx_barber_gallery_order ON public.barber_gallery(barber_id, display_order);

-- Enable Row Level Security (RLS)
ALTER TABLE public.barber_gallery ENABLE ROW LEVEL SECURITY;

-- Create RLS policies
-- Policy: Everyone can read gallery photos
CREATE POLICY "Public can read gallery"
  ON public.barber_gallery
  FOR SELECT
  USING (true);

-- Policy: Barbers can manage their own gallery
CREATE POLICY "Barbers can manage own gallery"
  ON public.barber_gallery
  FOR ALL
  USING (
    EXISTS (
      SELECT 1 FROM public.barbers
      WHERE barbers.id = barber_gallery.barber_id
      AND barbers.user_id = auth.uid()
    )
  )
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM public.barbers
      WHERE barbers.id = barber_gallery.barber_id
      AND barbers.user_id = auth.uid()
    )
  );

-- Add comment
COMMENT ON TABLE public.barber_gallery IS 'Portfolio photos for barbers';

