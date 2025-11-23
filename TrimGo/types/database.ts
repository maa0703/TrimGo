/**
 * Database Type Definitions
 * Based on Supabase schema from CONTEXT.md
 */

export type Database = {
  public: {
    Tables: {
      users: {
        Row: {
          id: string;
          email: string;
          first_name: string | null;
          last_name: string | null;
          phone: string | null;
          avatar_url: string | null;
          default_address_id: string | null;
          referral_code: string | null;
          referral_link: string | null;
          credits_balance: number;
          onboarding_completed: boolean;
          language_preference: string;
          notification_preferences: Record<string, any> | null;
          created_at: string;
          updated_at: string;
        };
        Insert: Omit<Database['public']['Tables']['users']['Row'], 'id' | 'created_at' | 'updated_at'>;
        Update: Partial<Database['public']['Tables']['users']['Insert']>;
      };
      addresses: {
        Row: {
          id: string;
          user_id: string;
          label: string;
          street_address: string;
          city: string;
          postal_code: string;
          country: string;
          latitude: number;
          longitude: number;
          is_default: boolean;
          created_at: string;
          updated_at: string;
        };
        Insert: Omit<Database['public']['Tables']['addresses']['Row'], 'id' | 'created_at' | 'updated_at'>;
        Update: Partial<Database['public']['Tables']['addresses']['Insert']>;
      };
      barbers: {
        Row: {
          id: string;
          user_id: string | null;
          name: string;
          email: string;
          phone: string;
          avatar_url: string | null;
          bio: string | null;
          is_verified: boolean;
          is_active: boolean;
          rating_average: number;
          total_reviews: number;
          total_bookings: number;
          qr_code_url: string | null;
          share_link: string | null;
          location_latitude: number | null;
          location_longitude: number | null;
          service_radius_km: number;
          created_at: string;
          updated_at: string;
        };
        Insert: Omit<Database['public']['Tables']['barbers']['Row'], 'id' | 'created_at' | 'updated_at'>;
        Update: Partial<Database['public']['Tables']['barbers']['Insert']>;
      };
      shops: {
        Row: {
          id: string;
          name: string;
          address: string;
          city: string;
          postal_code: string;
          country: string;
          latitude: number;
          longitude: number;
          phone: string | null;
          email: string | null;
          opening_hours: Record<string, any> | null;
          is_active: boolean;
          created_at: string;
          updated_at: string;
        };
        Insert: Omit<Database['public']['Tables']['shops']['Row'], 'id' | 'created_at' | 'updated_at'>;
        Update: Partial<Database['public']['Tables']['shops']['Insert']>;
      };
      services: {
        Row: {
          id: string;
          barber_id: string;
          category_id: string;
          name: string;
          description: string | null;
          duration_minutes: number;
          price_at_home: number;
          price_in_shop: number;
          is_available_at_home: boolean;
          is_available_in_shop: boolean;
          is_active: boolean;
          display_order: number;
          created_at: string;
          updated_at: string;
        };
        Insert: Omit<Database['public']['Tables']['services']['Row'], 'id' | 'created_at' | 'updated_at'>;
        Update: Partial<Database['public']['Tables']['services']['Insert']>;
      };
      bookings: {
        Row: {
          id: string;
          user_id: string;
          barber_id: string;
          service_id: string;
          shop_id: string | null;
          address_id: string | null;
          booking_type: 'at_home' | 'in_shop';
          scheduled_at: string;
          duration_minutes: number;
          price: number;
          status: 'pending' | 'confirmed' | 'in_progress' | 'completed' | 'cancelled';
          referral_code_used: string | null;
          payment_status: 'pending' | 'paid' | 'refunded';
          payment_method: string | null;
          cancellation_reason: string | null;
          cancelled_at: string | null;
          completed_at: string | null;
          barber_eta_minutes: number | null;
          barber_location_latitude: number | null;
          barber_location_longitude: number | null;
          created_at: string;
          updated_at: string;
        };
        Insert: Omit<Database['public']['Tables']['bookings']['Row'], 'id' | 'created_at' | 'updated_at'>;
        Update: Partial<Database['public']['Tables']['bookings']['Insert']>;
      };
      reviews: {
        Row: {
          id: string;
          booking_id: string;
          user_id: string;
          barber_id: string;
          rating: number;
          comment: string | null;
          is_verified: boolean;
          created_at: string;
          updated_at: string;
        };
        Insert: Omit<Database['public']['Tables']['reviews']['Row'], 'id' | 'created_at' | 'updated_at'>;
        Update: Partial<Database['public']['Tables']['reviews']['Insert']>;
      };
      favorites: {
        Row: {
          id: string;
          user_id: string;
          favorite_type: 'barber' | 'shop' | 'service';
          barber_id: string | null;
          shop_id: string | null;
          service_id: string | null;
          created_at: string;
        };
        Insert: Omit<Database['public']['Tables']['favorites']['Row'], 'id' | 'created_at'>;
        Update: Partial<Database['public']['Tables']['favorites']['Insert']>;
      };
    };
  };
};

