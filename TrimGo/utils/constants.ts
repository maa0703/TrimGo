/**
 * General App Constants
 */

export const APP_CONSTANTS = {
  // Booking Status
  BOOKING_STATUS: {
    PENDING: 'pending',
    CONFIRMED: 'confirmed',
    IN_PROGRESS: 'in_progress',
    COMPLETED: 'completed',
    CANCELLED: 'cancelled',
  },

  // Payment Status
  PAYMENT_STATUS: {
    PENDING: 'pending',
    PAID: 'paid',
    REFUNDED: 'refunded',
  },

  // Booking Type
  BOOKING_TYPE: {
    AT_HOME: 'at_home',
    IN_SHOP: 'in_shop',
  },

  // Favorite Types
  FAVORITE_TYPE: {
    BARBER: 'barber',
    SHOP: 'shop',
    SERVICE: 'service',
  },

  // Referral Status
  REFERRAL_STATUS: {
    PENDING: 'pending',
    COMPLETED: 'completed',
    EXPIRED: 'expired',
  },
} as const;

