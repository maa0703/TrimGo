-- Migration: Create barber_shops junction table
-- Description: Many-to-many relationship between barbers and shops
-- Run this in your Supabase SQL Editor

-- Create barber_shops table
CREATE TABLE IF NOT EXISTS public.barber_shops (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  barber_id UUID NOT NULL REFERENCES public.barbers(id) ON DELETE CASCADE,
  shop_id UUID NOT NULL REFERENCES public.shops(id) ON DELETE CASCADE,
  is_primary BOOLEAN DEFAULT false NOT NULL,
  created_at TIMESTAMPTZ DEFAULT NOW() NOT NULL,
  UNIQUE(barber_id, shop_id)
);

-- Create indexes
CREATE INDEX IF NOT EXISTS idx_barber_shops_barber_id ON public.barber_shops(barber_id);
CREATE INDEX IF NOT EXISTS idx_barber_shops_shop_id ON public.barber_shops(shop_id);
CREATE INDEX IF NOT EXISTS idx_barber_shops_primary ON public.barber_shops(barber_id, is_primary);

-- Enable Row Level Security (RLS)
ALTER TABLE public.barber_shops ENABLE ROW LEVEL SECURITY;

-- Create RLS policies
-- Policy: Everyone can read barber-shop relationships
CREATE POLICY "Public can read barber shops"
  ON public.barber_shops
  FOR SELECT
  USING (true);

-- Add comment
COMMENT ON TABLE public.barber_shops IS 'Many-to-many relationship between barbers and shops';

