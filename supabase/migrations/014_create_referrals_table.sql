-- Migration: Create referrals table
-- Description: Referral tracking system
-- Run this in your Supabase SQL Editor

-- Create referrals table
CREATE TABLE IF NOT EXISTS public.referrals (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  referrer_user_id UUID NOT NULL REFERENCES public.users(id) ON DELETE CASCADE, -- user who referred
  referred_user_id UUID REFERENCES public.users(id) ON DELETE SET NULL, -- new user who signed up
  referral_code TEXT NOT NULL,
  status TEXT NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'completed', 'expired')),
  credits_earned NUMERIC DEFAULT 0 NOT NULL,
  credits_awarded NUMERIC DEFAULT 0 NOT NULL,
  expires_at TIMESTAMPTZ,
  completed_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ DEFAULT NOW() NOT NULL
);

-- Create indexes
CREATE INDEX IF NOT EXISTS idx_referrals_referrer ON public.referrals(referrer_user_id);
CREATE INDEX IF NOT EXISTS idx_referrals_referred ON public.referrals(referred_user_id);
CREATE INDEX IF NOT EXISTS idx_referrals_code ON public.referrals(referral_code);
CREATE INDEX IF NOT EXISTS idx_referrals_status ON public.referrals(status);

-- Enable Row Level Security (RLS)
ALTER TABLE public.referrals ENABLE ROW LEVEL SECURITY;

-- Create RLS policies
-- Policy: Users can read their own referrals
CREATE POLICY "Users can read own referrals"
  ON public.referrals
  FOR SELECT
  USING (auth.uid() = referrer_user_id OR auth.uid() = referred_user_id);

-- Policy: Users can create referrals (when using a referral code)
CREATE POLICY "Users can create referrals"
  ON public.referrals
  FOR INSERT
  WITH CHECK (auth.uid() = referred_user_id);

-- Policy: System can update referrals (via service role)
-- Note: This would typically be handled by a database function or service role

-- Add comment
COMMENT ON TABLE public.referrals IS 'Referral tracking system';

