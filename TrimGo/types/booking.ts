import { Database } from './database';

/**
 * Booking Type Definitions
 */

export type Booking = Database['public']['Tables']['bookings']['Row'];
export type BookingInsert = Database['public']['Tables']['bookings']['Insert'];
export type BookingUpdate = Database['public']['Tables']['bookings']['Update'];

export type Review = Database['public']['Tables']['reviews']['Row'];
export type ReviewInsert = Database['public']['Tables']['reviews']['Insert'];
export type ReviewUpdate = Database['public']['Tables']['reviews']['Update'];

export type ReviewPhoto = {
  id: string;
  review_id: string;
  image_url: string;
  display_order: number;
  created_at: string;
};

