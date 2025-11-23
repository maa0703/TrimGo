import { createClient } from '@supabase/supabase-js';
import { Config } from '@/constants/Config';
import AsyncStorage from '@react-native-async-storage/async-storage';

/**
 * Supabase Client Configuration
 * Singleton instance for the app
 */

// Validate Supabase URL format
const isValidUrl = (url: string): boolean => {
  if (!url || url === 'your_supabase_url') return false;
  try {
    const parsed = new URL(url);
    return parsed.protocol === 'https:' || parsed.protocol === 'http:';
  } catch {
    return false;
  }
};

// Get Supabase credentials with fallback for development
const supabaseUrl = Config.supabase.url && isValidUrl(Config.supabase.url)
  ? Config.supabase.url
  : 'https://placeholder.supabase.co';

const supabaseKey = Config.supabase.anonKey && Config.supabase.anonKey !== 'your_supabase_anon_key'
  ? Config.supabase.anonKey
  : 'placeholder-key';

// Validate and log Supabase configuration status
const isConfigured = Config.supabase.url && 
                     Config.supabase.anonKey && 
                     isValidUrl(Config.supabase.url) &&
                     Config.supabase.anonKey !== 'your_supabase_anon_key';

if (isConfigured) {
  console.log('✅ Supabase configured successfully!');
} else {
  console.warn(
    '⚠️ Missing or invalid Supabase environment variables. Please check your .env file.\n' +
    'The app will continue to run, but Supabase features will not work until configured.'
  );
}

export const supabase = createClient(supabaseUrl, supabaseKey, {
  auth: {
    storage: AsyncStorage,
    autoRefreshToken: true,
    persistSession: true,
    detectSessionInUrl: false,
  },
});

