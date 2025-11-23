-- Migration: Create availability_slots table
-- Description: Barber availability schedule
-- Run this in your Supabase SQL Editor

-- Create availability_slots table
CREATE TABLE IF NOT EXISTS public.availability_slots (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  barber_id UUID NOT NULL REFERENCES public.barbers(id) ON DELETE CASCADE,
  day_of_week INTEGER NOT NULL CHECK (day_of_week >= 0 AND day_of_week <= 6), -- 0=Sunday, 1=Monday, ..., 6=Saturday
  start_time TIME NOT NULL,
  end_time TIME NOT NULL,
  is_available_at_home BOOLEAN DEFAULT true NOT NULL,
  is_available_in_shop BOOLEAN DEFAULT true NOT NULL,
  created_at TIMESTAMPTZ DEFAULT NOW() NOT NULL,
  UNIQUE(barber_id, day_of_week, start_time, end_time)
);

-- Create indexes
CREATE INDEX IF NOT EXISTS idx_availability_slots_barber_id ON public.availability_slots(barber_id);
CREATE INDEX IF NOT EXISTS idx_availability_slots_day ON public.availability_slots(barber_id, day_of_week);

-- Enable Row Level Security (RLS)
ALTER TABLE public.availability_slots ENABLE ROW LEVEL SECURITY;

-- Create RLS policies
-- Policy: Everyone can read availability slots
CREATE POLICY "Public can read availability"
  ON public.availability_slots
  FOR SELECT
  USING (true);

-- Policy: Barbers can manage their own availability
CREATE POLICY "Barbers can manage own availability"
  ON public.availability_slots
  FOR ALL
  USING (
    EXISTS (
      SELECT 1 FROM public.barbers
      WHERE barbers.id = availability_slots.barber_id
      AND barbers.user_id = auth.uid()
    )
  )
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM public.barbers
      WHERE barbers.id = availability_slots.barber_id
      AND barbers.user_id = auth.uid()
    )
  );

-- Add comment
COMMENT ON TABLE public.availability_slots IS 'Barber availability schedule';

