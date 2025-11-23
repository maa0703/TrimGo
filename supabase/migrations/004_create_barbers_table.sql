-- Migration: Create barbers table
-- Description: Barber profiles and information
-- Run this in your Supabase SQL Editor

-- Create barbers table
CREATE TABLE IF NOT EXISTS public.barbers (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID UNIQUE REFERENCES public.users(id) ON DELETE SET NULL, -- if barber has account
  name TEXT NOT NULL,
  email TEXT UNIQUE NOT NULL,
  phone TEXT UNIQUE NOT NULL,
  avatar_url TEXT,
  bio TEXT,
  is_verified BOOLEAN DEFAULT false NOT NULL,
  is_active BOOLEAN DEFAULT true NOT NULL,
  rating_average NUMERIC DEFAULT 0 NOT NULL,
  total_reviews INTEGER DEFAULT 0 NOT NULL,
  total_bookings INTEGER DEFAULT 0 NOT NULL,
  qr_code_url TEXT,
  share_link TEXT UNIQUE, -- trimgo.com/barber/[id]
  location_latitude NUMERIC, -- for at-home service radius
  location_longitude NUMERIC,
  service_radius_km INTEGER DEFAULT 10 NOT NULL,
  created_at TIMESTAMPTZ DEFAULT NOW() NOT NULL,
  updated_at TIMESTAMPTZ DEFAULT NOW() NOT NULL
);

-- Create indexes
CREATE INDEX IF NOT EXISTS idx_barbers_user_id ON public.barbers(user_id);
CREATE INDEX IF NOT EXISTS idx_barbers_verified ON public.barbers(is_verified, is_active);
CREATE INDEX IF NOT EXISTS idx_barbers_rating ON public.barbers(rating_average DESC);
CREATE INDEX IF NOT EXISTS idx_barbers_active ON public.barbers(is_active);
CREATE INDEX IF NOT EXISTS idx_barbers_location ON public.barbers USING GIST (
  point(location_longitude, location_latitude)
) WHERE location_longitude IS NOT NULL AND location_latitude IS NOT NULL;

-- Create trigger to automatically update updated_at
CREATE TRIGGER update_barbers_updated_at
  BEFORE UPDATE ON public.barbers
  FOR EACH ROW
  EXECUTE FUNCTION public.handle_updated_at();

-- Enable Row Level Security (RLS)
ALTER TABLE public.barbers ENABLE ROW LEVEL SECURITY;

-- Create RLS policies
-- Policy: Everyone can read active barbers
CREATE POLICY "Public can read active barbers"
  ON public.barbers
  FOR SELECT
  USING (is_active = true);

-- Policy: Barbers can read/update their own profile
CREATE POLICY "Barbers can manage own profile"
  ON public.barbers
  FOR ALL
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

-- Add comment
COMMENT ON TABLE public.barbers IS 'Barber profiles and information';

