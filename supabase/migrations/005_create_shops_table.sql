-- Migration: Create shops table
-- Description: Barbershop locations for in-shop services
-- Run this in your Supabase SQL Editor

-- Create shops table
CREATE TABLE IF NOT EXISTS public.shops (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL,
  address TEXT NOT NULL,
  city TEXT NOT NULL,
  postal_code TEXT NOT NULL,
  country TEXT NOT NULL,
  latitude NUMERIC NOT NULL,
  longitude NUMERIC NOT NULL,
  phone TEXT,
  email TEXT,
  opening_hours JSONB, -- {monday: {open: "09:00", close: "18:00"}, ...}
  is_active BOOLEAN DEFAULT true NOT NULL,
  created_at TIMESTAMPTZ DEFAULT NOW() NOT NULL,
  updated_at TIMESTAMPTZ DEFAULT NOW() NOT NULL
);

-- Create indexes
CREATE INDEX IF NOT EXISTS idx_shops_active ON public.shops(is_active);
CREATE INDEX IF NOT EXISTS idx_shops_location ON public.shops USING GIST (
  point(longitude, latitude)
);

-- Create trigger to automatically update updated_at
CREATE TRIGGER update_shops_updated_at
  BEFORE UPDATE ON public.shops
  FOR EACH ROW
  EXECUTE FUNCTION public.handle_updated_at();

-- Enable Row Level Security (RLS)
ALTER TABLE public.shops ENABLE ROW LEVEL SECURITY;

-- Create RLS policies
-- Policy: Everyone can read active shops
CREATE POLICY "Public can read active shops"
  ON public.shops
  FOR SELECT
  USING (is_active = true);

-- Policy: Authenticated users can read all shops
CREATE POLICY "Authenticated users can read all shops"
  ON public.shops
  FOR SELECT
  TO authenticated
  USING (true);

-- Add comment
COMMENT ON TABLE public.shops IS 'Barbershop locations for in-shop services';

