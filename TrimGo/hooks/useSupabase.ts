import { supabase } from '@/services/supabase/client';

/**
 * Custom hook for Supabase client access
 */
export function useSupabase() {
  return supabase;
}

