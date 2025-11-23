/**
 * Route Names Constants
 * Centralized route definitions for Expo Router
 */

export const Routes = {
  // Auth Routes
  auth: {
    welcome: '/',
    login: '/(auth)/login',
    signup: '/(auth)/signup',
  },

  // Main App Routes
  tabs: {
    home: '/(tabs)',
    bookings: '/(tabs)/bookings',
    favorites: '/(tabs)/favorites',
    profile: '/(tabs)/profile',
  },

  // Feature Routes
  barber: {
    profile: (id: string) => `/barber/${id}`,
  },

  booking: {
    new: '/booking/new',
    details: (id: string) => `/booking/${id}`,
  },

  onboarding: {
    index: '/onboarding',
  },
} as const;

