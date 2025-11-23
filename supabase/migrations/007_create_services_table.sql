-- Migration: Create services table
-- Description: Services offered by barbers
-- Run this in your Supabase SQL Editor

-- Create services table
CREATE TABLE IF NOT EXISTS public.services (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  barber_id UUID NOT NULL REFERENCES public.barbers(id) ON DELETE CASCADE,
  category_id UUID NOT NULL REFERENCES public.categories(id) ON DELETE RESTRICT,
  name TEXT NOT NULL,
  description TEXT,
  duration_minutes INTEGER NOT NULL,
  price_at_home NUMERIC NOT NULL,
  price_in_shop NUMERIC NOT NULL,
  is_available_at_home BOOLEAN DEFAULT true NOT NULL,
  is_available_in_shop BOOLEAN DEFAULT true NOT NULL,
  is_active BOOLEAN DEFAULT true NOT NULL,
  display_order INTEGER DEFAULT 0,
  created_at TIMESTAMPTZ DEFAULT NOW() NOT NULL,
  updated_at TIMESTAMPTZ DEFAULT NOW() NOT NULL
);

-- Create indexes
CREATE INDEX IF NOT EXISTS idx_services_barber_id ON public.services(barber_id);
CREATE INDEX IF NOT EXISTS idx_services_category_id ON public.services(category_id);
CREATE INDEX IF NOT EXISTS idx_services_active ON public.services(barber_id, is_active, display_order);

-- Create trigger to automatically update updated_at
CREATE TRIGGER update_services_updated_at
  BEFORE UPDATE ON public.services
  FOR EACH ROW
  EXECUTE FUNCTION public.handle_updated_at();

-- Enable Row Level Security (RLS)
ALTER TABLE public.services ENABLE ROW LEVEL SECURITY;

-- Create RLS policies
-- Policy: Everyone can read active services
CREATE POLICY "Public can read active services"
  ON public.services
  FOR SELECT
  USING (is_active = true);

-- Policy: Barbers can manage their own services
CREATE POLICY "Barbers can manage own services"
  ON public.services
  FOR ALL
  USING (
    EXISTS (
      SELECT 1 FROM public.barbers
      WHERE barbers.id = services.barber_id
      AND barbers.user_id = auth.uid()
    )
  )
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM public.barbers
      WHERE barbers.id = services.barber_id
      AND barbers.user_id = auth.uid()
    )
  );

-- Add comment
COMMENT ON TABLE public.services IS 'Services offered by barbers';

