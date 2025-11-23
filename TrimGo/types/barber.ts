import { Database } from './database';

/**
 * Barber Type Definitions
 */

export type Barber = Database['public']['Tables']['barbers']['Row'];
export type BarberInsert = Database['public']['Tables']['barbers']['Insert'];
export type BarberUpdate = Database['public']['Tables']['barbers']['Update'];

export type Shop = Database['public']['Tables']['shops']['Row'];
export type ShopInsert = Database['public']['Tables']['shops']['Insert'];
export type ShopUpdate = Database['public']['Tables']['shops']['Update'];

export type Service = Database['public']['Tables']['services']['Row'];
export type ServiceInsert = Database['public']['Tables']['services']['Insert'];
export type ServiceUpdate = Database['public']['Tables']['services']['Update'];

export type BarberGallery = {
  id: string;
  barber_id: string;
  image_url: string;
  caption: string | null;
  display_order: number;
  created_at: string;
};

export type AvailabilitySlot = {
  id: string;
  barber_id: string;
  day_of_week: number; // 0=Sunday, 1=Monday, ..., 6=Saturday
  start_time: string;
  end_time: string;
  is_available_at_home: boolean;
  is_available_in_shop: boolean;
  created_at: string;
};

