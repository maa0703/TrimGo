import { supabase } from './client';
import { Barber, Service, BarberGallery, AvailabilitySlot } from '@/types/barber';

/**
 * Barber Service
 * Handles all barber-related queries and operations
 */

export interface BarberFilters {
  minRating?: number;
  location?: {
    latitude: number;
    longitude: number;
    radiusKm?: number;
  };
  isAvailable?: boolean;
  isVerified?: boolean;
}

export interface NearbyBarberParams {
  latitude: number;
  longitude: number;
  radiusKm?: number;
}

export const barberService = {
  /**
   * Get barbers with optional filters
   */
  async getBarbers(filters?: BarberFilters) {
    try {
      let query = supabase
        .from('barbers')
        .select('*')
        .eq('is_active', true);

      // Apply filters
      if (filters?.minRating) {
        query = query.gte('rating_average', filters.minRating);
      }

      if (filters?.isVerified !== undefined) {
        query = query.eq('is_verified', filters.isVerified);
      }

      // Order by rating (highest first)
      query = query.order('rating_average', { ascending: false });

      const { data, error } = await query;

      if (error) throw error;

      // Filter by location if provided (client-side filtering for now)
      // Note: For production, consider using PostGIS for server-side filtering
      let filteredData = data;
      if (filters?.location && data) {
        const radius = filters.location.radiusKm || 10;
        filteredData = data.filter((barber) => {
          if (!barber.location_latitude || !barber.location_longitude) return false;
          const distance = calculateDistance(
            filters.location!.latitude,
            filters.location!.longitude,
            barber.location_latitude,
            barber.location_longitude
          );
          return distance <= radius;
        });
      }

      return { data: filteredData, error: null };
    } catch (error) {
      return { data: null, error };
    }
  },

  /**
   * Get barber by ID with full profile (services, gallery, reviews)
   */
  async getBarberById(id: string) {
    try {
      // Get barber
      const { data: barber, error: barberError } = await supabase
        .from('barbers')
        .select('*')
        .eq('id', id)
        .eq('is_active', true)
        .single();

      if (barberError) throw barberError;
      if (!barber) {
        return { data: null, error: new Error('Barber not found') };
      }

      // Get services
      const { data: services, error: servicesError } = await supabase
        .from('services')
        .select('*')
        .eq('barber_id', id)
        .eq('is_active', true)
        .order('display_order', { ascending: true });

      if (servicesError) throw servicesError;

      // Get gallery
      const { data: gallery, error: galleryError } = await supabase
        .from('barber_gallery')
        .select('*')
        .eq('barber_id', id)
        .order('display_order', { ascending: true });

      if (galleryError) throw galleryError;

      // Get reviews
      const { data: reviews, error: reviewsError } = await supabase
        .from('reviews')
        .select('*')
        .eq('barber_id', id)
        .order('created_at', { ascending: false })
        .limit(10);

      if (reviewsError) throw reviewsError;

      return {
        data: {
          ...barber,
          services: services || [],
          gallery: gallery || [],
          reviews: reviews || [],
        },
        error: null,
      };
    } catch (error) {
      return { data: null, error };
    }
  },

  /**
   * Get barbers nearby a location
   */
  async getBarbersNearby(lat: number, lng: number, radius: number = 10) {
    try {
      // Get all active barbers with location
      const { data, error } = await supabase
        .from('barbers')
        .select('*')
        .eq('is_active', true)
        .not('location_latitude', 'is', null)
        .not('location_longitude', 'is', null);

      if (error) throw error;

      // Filter by distance (client-side)
      // Note: For production, use PostGIS for efficient server-side filtering
      const nearbyBarbers = (data || []).filter((barber) => {
        if (!barber.location_latitude || !barber.location_longitude) return false;
        const distance = calculateDistance(
          lat,
          lng,
          barber.location_latitude,
          barber.location_longitude
        );
        return distance <= radius;
      });

      // Sort by distance
      nearbyBarbers.sort((a, b) => {
        const distA = calculateDistance(
          lat,
          lng,
          a.location_latitude!,
          a.location_longitude!
        );
        const distB = calculateDistance(
          lat,
          lng,
          b.location_latitude!,
          b.location_longitude!
        );
        return distA - distB;
      });

      return { data: nearbyBarbers, error: null };
    } catch (error) {
      return { data: null, error };
    }
  },

  /**
   * Get services for a barber
   */
  async getBarberServices(barberId: string) {
    try {
      const { data, error } = await supabase
        .from('services')
        .select('*')
        .eq('barber_id', barberId)
        .eq('is_active', true)
        .order('display_order', { ascending: true });

      if (error) throw error;
      return { data, error: null };
    } catch (error) {
      return { data: null, error };
    }
  },

  /**
   * Get gallery photos for a barber
   */
  async getBarberGallery(barberId: string) {
    try {
      const { data, error } = await supabase
        .from('barber_gallery')
        .select('*')
        .eq('barber_id', barberId)
        .order('display_order', { ascending: true });

      if (error) throw error;
      return { data, error: null };
    } catch (error) {
      return { data: null, error };
    }
  },

  /**
   * Get available time slots for a barber on a specific date
   */
  async getBarberAvailability(barberId: string, date: Date) {
    try {
      const dayOfWeek = date.getDay(); // 0 = Sunday, 1 = Monday, etc.

      // Get availability slots for this day of week
      const { data: slots, error: slotsError } = await supabase
        .from('availability_slots')
        .select('*')
        .eq('barber_id', barberId)
        .eq('day_of_week', dayOfWeek)
        .order('start_time', { ascending: true });

      if (slotsError) throw slotsError;

      // Get existing bookings for this date
      const startOfDay = new Date(date);
      startOfDay.setHours(0, 0, 0, 0);
      const endOfDay = new Date(date);
      endOfDay.setHours(23, 59, 59, 999);

      const { data: bookings, error: bookingsError } = await supabase
        .from('bookings')
        .select('scheduled_at, duration_minutes')
        .eq('barber_id', barberId)
        .gte('scheduled_at', startOfDay.toISOString())
        .lte('scheduled_at', endOfDay.toISOString())
        .in('status', ['pending', 'confirmed', 'in_progress']);

      if (bookingsError) throw bookingsError;

      // Calculate available time slots
      const availableSlots: string[] = [];
      const bookedTimes = (bookings || []).map((booking) => ({
        start: new Date(booking.scheduled_at),
        end: new Date(
          new Date(booking.scheduled_at).getTime() +
            booking.duration_minutes * 60000
        ),
      }));

      (slots || []).forEach((slot) => {
        const slotStart = new Date(date);
        const [startHours, startMinutes] = slot.start_time.split(':').map(Number);
        slotStart.setHours(startHours, startMinutes, 0, 0);

        const slotEnd = new Date(date);
        const [endHours, endMinutes] = slot.end_time.split(':').map(Number);
        slotEnd.setHours(endHours, endMinutes, 0, 0);

        // Generate 30-minute slots within this availability window
        let currentTime = new Date(slotStart);
        while (currentTime < slotEnd) {
          const slotEndTime = new Date(currentTime.getTime() + 30 * 60000); // 30 min slots

          // Check if this slot conflicts with any booking
          const isBooked = bookedTimes.some((booking) => {
            return (
              (currentTime >= booking.start && currentTime < booking.end) ||
              (slotEndTime > booking.start && slotEndTime <= booking.end) ||
              (currentTime <= booking.start && slotEndTime >= booking.end)
            );
          });

          if (!isBooked && slotEndTime <= slotEnd) {
            availableSlots.push(currentTime.toISOString());
          }

          currentTime = new Date(currentTime.getTime() + 30 * 60000);
        }
      });

      return { data: availableSlots, error: null };
    } catch (error) {
      return { data: null, error };
    }
  },
};

/**
 * Calculate distance between two coordinates using Haversine formula
 * Returns distance in kilometers
 */
function calculateDistance(
  lat1: number,
  lon1: number,
  lat2: number,
  lon2: number
): number {
  const R = 6371; // Earth's radius in kilometers
  const dLat = toRad(lat2 - lat1);
  const dLon = toRad(lon2 - lon1);
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(toRad(lat1)) *
      Math.cos(toRad(lat2)) *
      Math.sin(dLon / 2) *
      Math.sin(dLon / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return R * c;
}

function toRad(degrees: number): number {
  return (degrees * Math.PI) / 180;
}

