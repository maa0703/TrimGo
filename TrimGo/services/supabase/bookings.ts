import { supabase } from './client';
import { Booking, BookingInsert, BookingUpdate } from '@/types/booking';
import { barberService } from './barbers';

/**
 * Booking Service
 * Handles all booking-related operations
 */

export interface CreateBookingData {
  user_id: string;
  barber_id: string;
  service_id: string;
  shop_id?: string | null;
  address_id?: string | null;
  booking_type: 'at_home' | 'in_shop';
  scheduled_at: string;
  duration_minutes: number;
  price: number;
  referral_code_used?: string | null;
  payment_method?: string | null;
}

export type BookingStatus =
  | 'pending'
  | 'confirmed'
  | 'in_progress'
  | 'completed'
  | 'cancelled';

export const bookingService = {
  /**
   * Create a new booking with validation
   */
  async createBooking(data: CreateBookingData) {
    try {
      // Validate required fields
      if (!data.user_id || !data.barber_id || !data.service_id) {
        throw new Error('Missing required fields: user_id, barber_id, service_id');
      }

      if (!data.scheduled_at || !data.duration_minutes || !data.price) {
        throw new Error('Missing required fields: scheduled_at, duration_minutes, price');
      }

      // Validate booking type
      if (data.booking_type === 'at_home' && !data.address_id) {
        throw new Error('address_id is required for at_home bookings');
      }

      if (data.booking_type === 'in_shop' && !data.shop_id) {
        throw new Error('shop_id is required for in_shop bookings');
      }

      // Check if time slot is available
      const scheduledDate = new Date(data.scheduled_at);
      const { data: availableSlots, error: availabilityError } =
        await this.getAvailableTimeSlots(
          data.barber_id,
          scheduledDate,
          data.service_id
        );

      if (availabilityError) throw availabilityError;

      const isAvailable = availableSlots?.some(
        (slot) => new Date(slot).getTime() === scheduledDate.getTime()
      );

      if (!isAvailable) {
        throw new Error('Selected time slot is not available');
      }

      // Create booking
      const bookingData: BookingInsert = {
        user_id: data.user_id,
        barber_id: data.barber_id,
        service_id: data.service_id,
        shop_id: data.shop_id || null,
        address_id: data.address_id || null,
        booking_type: data.booking_type,
        scheduled_at: data.scheduled_at,
        duration_minutes: data.duration_minutes,
        price: data.price,
        referral_code_used: data.referral_code_used || null,
        payment_method: data.payment_method || null,
        status: 'pending',
        payment_status: 'pending',
      };

      const { data: booking, error } = await supabase
        .from('bookings')
        .insert(bookingData)
        .select()
        .single();

      if (error) throw error;
      return { data: booking, error: null };
    } catch (error) {
      return { data: null, error };
    }
  },

  /**
   * Get user's bookings with optional status filter
   */
  async getUserBookings(userId: string, status?: BookingStatus) {
    try {
      let query = supabase
        .from('bookings')
        .select('*')
        .eq('user_id', userId)
        .order('scheduled_at', { ascending: false });

      if (status) {
        query = query.eq('status', status);
      }

      const { data, error } = await query;

      if (error) throw error;
      return { data, error: null };
    } catch (error) {
      return { data: null, error };
    }
  },

  /**
   * Get booking by ID with full details
   */
  async getBookingById(id: string) {
    try {
      const { data, error } = await supabase
        .from('bookings')
        .select(
          `
          *,
          barbers (*),
          services (*),
          shops (*),
          addresses (*)
        `
        )
        .eq('id', id)
        .single();

      if (error) throw error;
      return { data, error: null };
    } catch (error) {
      return { data: null, error };
    }
  },

  /**
   * Update booking status
   */
  async updateBookingStatus(id: string, status: BookingStatus) {
    try {
      const updateData: BookingUpdate = {
        status,
        updated_at: new Date().toISOString(),
      };

      // Set completed_at if status is completed
      if (status === 'completed') {
        updateData.completed_at = new Date().toISOString();
      }

      // Set cancelled_at if status is cancelled
      if (status === 'cancelled') {
        updateData.cancelled_at = new Date().toISOString();
      }

      const { data, error } = await supabase
        .from('bookings')
        .update(updateData)
        .eq('id', id)
        .select()
        .single();

      if (error) throw error;
      return { data, error: null };
    } catch (error) {
      return { data: null, error };
    }
  },

  /**
   * Cancel a booking with reason
   */
  async cancelBooking(id: string, reason: string) {
    try {
      if (!reason || reason.trim().length === 0) {
        throw new Error('Cancellation reason is required');
      }

      const updateData: BookingUpdate = {
        status: 'cancelled',
        cancellation_reason: reason,
        cancelled_at: new Date().toISOString(),
        updated_at: new Date().toISOString(),
      };

      const { data, error } = await supabase
        .from('bookings')
        .update(updateData)
        .eq('id', id)
        .select()
        .single();

      if (error) throw error;
      return { data, error: null };
    } catch (error) {
      return { data: null, error };
    }
  },

  /**
   * Get available time slots for a barber on a specific date
   */
  async getAvailableTimeSlots(
    barberId: string,
    date: Date,
    serviceId: string
  ) {
    try {
      // Get service duration
      const { data: service, error: serviceError } = await supabase
        .from('services')
        .select('duration_minutes')
        .eq('id', serviceId)
        .single();

      if (serviceError) throw serviceError;
      if (!service) {
        throw new Error('Service not found');
      }

      const serviceDuration = service.duration_minutes;

      // Get barber availability using barberService
      const { data: availableSlots, error: availabilityError } =
        await barberService.getBarberAvailability(barberId, date);

      if (availabilityError) throw availabilityError;

      // Filter slots that can accommodate the service duration
      const validSlots = (availableSlots || []).filter((slot) => {
        const slotTime = new Date(slot);
        const slotEndTime = new Date(slotTime.getTime() + serviceDuration * 60000);
        const dayEnd = new Date(date);
        dayEnd.setHours(23, 59, 59, 999);

        // Check if service fits within the day
        return slotEndTime <= dayEnd;
      });

      return { data: validSlots, error: null };
    } catch (error) {
      return { data: null, error };
    }
  },
};

