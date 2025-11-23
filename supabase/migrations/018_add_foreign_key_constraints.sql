-- Migration: Add additional foreign key constraints
-- Description: Add foreign key constraint for users.default_address_id
-- Run this in your Supabase SQL Editor after all tables are created

-- Add foreign key constraint for users.default_address_id
-- This is done separately because addresses table is created after users
ALTER TABLE public.users
  ADD CONSTRAINT fk_users_default_address
  FOREIGN KEY (default_address_id)
  REFERENCES public.addresses(id)
  ON DELETE SET NULL;

-- Add comment
COMMENT ON CONSTRAINT fk_users_default_address ON public.users IS 'Foreign key to default address';

