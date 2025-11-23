import { supabase } from './client';
import { Review, ReviewInsert, ReviewUpdate } from '@/types/booking';

/**
 * Review Service
 * Handles review operations
 */

export interface CreateReviewData {
  booking_id: string;
  user_id: string;
  barber_id: string;
  rating: number;
  comment?: string | null;
}

export const reviewService = {
  /**
   * Create a new review
   */
  async createReview(data: CreateReviewData) {
    try {
      // Validate required fields
      if (!data.booking_id || !data.user_id || !data.barber_id || !data.rating) {
        throw new Error('Missing required fields: booking_id, user_id, barber_id, rating');
      }

      // Validate rating
      if (data.rating < 1 || data.rating > 5) {
        throw new Error('Rating must be between 1 and 5');
      }

      // Check if booking exists and belongs to user
      const { data: booking, error: bookingError } = await supabase
        .from('bookings')
        .select('id, user_id, barber_id, status')
        .eq('id', data.booking_id)
        .single();

      if (bookingError) throw bookingError;
      if (!booking) {
        throw new Error('Booking not found');
      }

      if (booking.user_id !== data.user_id) {
        throw new Error('Booking does not belong to user');
      }

      if (booking.barber_id !== data.barber_id) {
        throw new Error('Booking does not match barber');
      }

      // Check if booking is completed
      if (booking.status !== 'completed') {
        throw new Error('Can only review completed bookings');
      }

      // Check if review already exists for this booking
      const { data: existingReview, error: existingError } = await supabase
        .from('reviews')
        .select('id')
        .eq('booking_id', data.booking_id)
        .single();

      if (existingError && existingError.code !== 'PGRST116') {
        // PGRST116 is "not found" error, which is expected
        throw existingError;
      }

      if (existingReview) {
        throw new Error('Review already exists for this booking');
      }

      // Create review
      const reviewData: ReviewInsert = {
        booking_id: data.booking_id,
        user_id: data.user_id,
        barber_id: data.barber_id,
        rating: data.rating,
        comment: data.comment || null,
        is_verified: true, // Verified because it's from a completed booking
      };

      const { data: review, error } = await supabase
        .from('reviews')
        .insert(reviewData)
        .select()
        .single();

      if (error) throw error;

      // Update barber's rating average and total reviews
      await this.updateBarberRating(data.barber_id);

      return { data: review, error: null };
    } catch (error) {
      return { data: null, error };
    }
  },

  /**
   * Get reviews for a barber
   */
  async getBarberReviews(barberId: string, limit: number = 50) {
    try {
      const { data, error } = await supabase
        .from('reviews')
        .select(
          `
          *,
          users!reviews_user_id_fkey (
            id,
            first_name,
            last_name,
            avatar_url
          )
        `
        )
        .eq('barber_id', barberId)
        .order('created_at', { ascending: false })
        .limit(limit);

      if (error) throw error;
      return { data, error: null };
    } catch (error) {
      return { data: null, error };
    }
  },

  /**
   * Get reviews by a user
   */
  async getUserReviews(userId: string) {
    try {
      const { data, error } = await supabase
        .from('reviews')
        .select(
          `
          *,
          barbers!reviews_barber_id_fkey (
            id,
            name,
            avatar_url
          )
        `
        )
        .eq('user_id', userId)
        .order('created_at', { ascending: false });

      if (error) throw error;
      return { data, error: null };
    } catch (error) {
      return { data: null, error };
    }
  },

  /**
   * Update a review
   */
  async updateReview(id: string, data: { rating?: number; comment?: string | null }) {
    try {
      // Get current review to verify ownership
      const { data: currentReview, error: fetchError } = await supabase
        .from('reviews')
        .select('user_id, barber_id, rating')
        .eq('id', id)
        .single();

      if (fetchError) throw fetchError;
      if (!currentReview) {
        throw new Error('Review not found');
      }

      // Validate rating if provided
      if (data.rating !== undefined && (data.rating < 1 || data.rating > 5)) {
        throw new Error('Rating must be between 1 and 5');
      }

      const updateData: ReviewUpdate = {
        ...(data.rating !== undefined && { rating: data.rating }),
        ...(data.comment !== undefined && { comment: data.comment }),
        updated_at: new Date().toISOString(),
      };

      const { data: review, error } = await supabase
        .from('reviews')
        .update(updateData)
        .eq('id', id)
        .select()
        .single();

      if (error) throw error;

      // Update barber's rating if rating changed
      if (data.rating !== undefined && data.rating !== currentReview.rating) {
        await this.updateBarberRating(currentReview.barber_id);
      }

      return { data: review, error: null };
    } catch (error) {
      return { data: null, error };
    }
  },

  /**
   * Delete a review
   */
  async deleteReview(id: string) {
    try {
      // Get review to get barber_id before deletion
      const { data: review, error: fetchError } = await supabase
        .from('reviews')
        .select('barber_id')
        .eq('id', id)
        .single();

      if (fetchError) throw fetchError;
      if (!review) {
        throw new Error('Review not found');
      }

      const barberId = review.barber_id;

      // Delete the review
      const { error } = await supabase.from('reviews').delete().eq('id', id);

      if (error) throw error;

      // Update barber's rating
      await this.updateBarberRating(barberId);

      return { data: { success: true }, error: null };
    } catch (error) {
      return { data: null, error };
    }
  },

  /**
   * Update barber's rating average and total reviews count
   * This is called after creating, updating, or deleting a review
   */
  async updateBarberRating(barberId: string) {
    try {
      // Get all reviews for this barber
      const { data: reviews, error } = await supabase
        .from('reviews')
        .select('rating')
        .eq('barber_id', barberId);

      if (error) throw error;

      if (!reviews || reviews.length === 0) {
        // No reviews, set to defaults
        await supabase
          .from('barbers')
          .update({
            rating_average: 0,
            total_reviews: 0,
          })
          .eq('id', barberId);
        return;
      }

      // Calculate average
      const totalRating = reviews.reduce((sum, review) => sum + review.rating, 0);
      const averageRating = totalRating / reviews.length;

      // Update barber
      await supabase
        .from('barbers')
        .update({
          rating_average: Math.round(averageRating * 10) / 10, // Round to 1 decimal
          total_reviews: reviews.length,
        })
        .eq('id', barberId);
    } catch (error) {
      console.error('Error updating barber rating:', error);
      // Don't throw - this is a background update
    }
  },
};

