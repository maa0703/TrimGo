/**
 * App Configuration Constants
 */

// Debug: Log environment variables (only in development)
if (__DEV__) {
  console.log('🔍 Environment Variables Check:');
  console.log('EXPO_PUBLIC_SUPABASE_URL:', process.env.EXPO_PUBLIC_SUPABASE_URL ? '✅ Set' : '❌ Missing');
  console.log('EXPO_PUBLIC_SUPABASE_ANON_KEY:', process.env.EXPO_PUBLIC_SUPABASE_ANON_KEY ? '✅ Set' : '❌ Missing');
}

export const Config = {
  app: {
    name: 'TrimGo',
    tagline: 'Haircuts On-Demand',
    url: process.env.EXPO_PUBLIC_APP_URL || 'https://trimgo.com',
  },
  
  supabase: {
    url: process.env.EXPO_PUBLIC_SUPABASE_URL || '',
    anonKey: process.env.EXPO_PUBLIC_SUPABASE_ANON_KEY || '',
  },

  booking: {
    defaultServiceRadiusKm: 10,
    minBookingAdvanceMinutes: 30,
    maxBookingAdvanceDays: 30,
  },

  referral: {
    creditsPerReferral: 10,
    referralDiscountPercent: 15,
    referralCodeLength: 8,
  },
} as const;

