-- Migration: Create favorites table
-- Description: User favorites (barbers, shops, services)
-- Run this in your Supabase SQL Editor

-- Create favorites table
CREATE TABLE IF NOT EXISTS public.favorites (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES public.users(id) ON DELETE CASCADE,
  favorite_type TEXT NOT NULL CHECK (favorite_type IN ('barber', 'shop', 'service')),
  barber_id UUID REFERENCES public.barbers(id) ON DELETE CASCADE,
  shop_id UUID REFERENCES public.shops(id) ON DELETE CASCADE,
  service_id UUID REFERENCES public.services(id) ON DELETE CASCADE,
  created_at TIMESTAMPTZ DEFAULT NOW() NOT NULL,
  CONSTRAINT favorites_type_check CHECK (
    (favorite_type = 'barber' AND barber_id IS NOT NULL AND shop_id IS NULL AND service_id IS NULL) OR
    (favorite_type = 'shop' AND shop_id IS NOT NULL AND barber_id IS NULL AND service_id IS NULL) OR
    (favorite_type = 'service' AND service_id IS NOT NULL AND barber_id IS NULL AND shop_id IS NULL)
  )
);

-- Create indexes
CREATE INDEX IF NOT EXISTS idx_favorites_user_id ON public.favorites(user_id);
CREATE INDEX IF NOT EXISTS idx_favorites_type ON public.favorites(favorite_type, user_id);
CREATE INDEX IF NOT EXISTS idx_favorites_barber_id ON public.favorites(barber_id) WHERE barber_id IS NOT NULL;
CREATE INDEX IF NOT EXISTS idx_favorites_shop_id ON public.favorites(shop_id) WHERE shop_id IS NOT NULL;
CREATE INDEX IF NOT EXISTS idx_favorites_service_id ON public.favorites(service_id) WHERE service_id IS NOT NULL;

-- Create unique index to prevent duplicate favorites
CREATE UNIQUE INDEX IF NOT EXISTS idx_favorites_unique ON public.favorites(
  user_id, 
  favorite_type, 
  COALESCE(barber_id::text, ''), 
  COALESCE(shop_id::text, ''), 
  COALESCE(service_id::text, '')
);

-- Enable Row Level Security (RLS)
ALTER TABLE public.favorites ENABLE ROW LEVEL SECURITY;

-- Create RLS policies
-- Policy: Users can read their own favorites
CREATE POLICY "Users can read own favorites"
  ON public.favorites
  FOR SELECT
  USING (auth.uid() = user_id);

-- Policy: Users can create their own favorites
CREATE POLICY "Users can create own favorites"
  ON public.favorites
  FOR INSERT
  WITH CHECK (auth.uid() = user_id);

-- Policy: Users can delete their own favorites
CREATE POLICY "Users can delete own favorites"
  ON public.favorites
  FOR DELETE
  USING (auth.uid() = user_id);

-- Add comment
COMMENT ON TABLE public.favorites IS 'User favorites (barbers, shops, services)';

