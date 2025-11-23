import { supabase } from './client';
import { Database } from '@/types/database';

/**
 * Favorites Service
 * Handles favorites management operations
 */

type Favorite = Database['public']['Tables']['favorites']['Row'];
type FavoriteInsert = Database['public']['Tables']['favorites']['Insert'];

export type FavoriteType = 'barber' | 'shop' | 'service';

export interface AddFavoriteData {
  userId: string;
  type: FavoriteType;
  barberId?: string;
  shopId?: string;
  serviceId?: string;
}

export const favoriteService = {
  /**
   * Get all favorites for a user
   */
  async getUserFavorites(userId: string) {
    try {
      const { data, error } = await supabase
        .from('favorites')
        .select('*')
        .eq('user_id', userId)
        .order('created_at', { ascending: false });

      if (error) throw error;
      return { data, error: null };
    } catch (error) {
      return { data: null, error };
    }
  },

  /**
   * Get favorites by type
   */
  async getUserFavoritesByType(userId: string, type: FavoriteType) {
    try {
      const { data, error } = await supabase
        .from('favorites')
        .select('*')
        .eq('user_id', userId)
        .eq('favorite_type', type)
        .order('created_at', { ascending: false });

      if (error) throw error;
      return { data, error: null };
    } catch (error) {
      return { data: null, error };
    }
  },

  /**
   * Add a favorite
   */
  async addFavorite(userId: string, type: FavoriteType, id: string) {
    try {
      // Validate type and id combination
      let favoriteData: FavoriteInsert;

      switch (type) {
        case 'barber':
          favoriteData = {
            user_id: userId,
            favorite_type: 'barber',
            barber_id: id,
            shop_id: null,
            service_id: null,
          };
          break;
        case 'shop':
          favoriteData = {
            user_id: userId,
            favorite_type: 'shop',
            barber_id: null,
            shop_id: id,
            service_id: null,
          };
          break;
        case 'service':
          favoriteData = {
            user_id: userId,
            favorite_type: 'service',
            barber_id: null,
            shop_id: null,
            service_id: id,
          };
          break;
        default:
          throw new Error(`Invalid favorite type: ${type}`);
      }

      // Check if already favorited
      const { data: existing, error: checkError } = await supabase
        .from('favorites')
        .select('id')
        .eq('user_id', userId)
        .eq('favorite_type', type)
        .eq(
          type === 'barber' ? 'barber_id' : type === 'shop' ? 'shop_id' : 'service_id',
          id
        )
        .single();

      if (checkError && checkError.code !== 'PGRST116') {
        // PGRST116 is "not found" error, which is expected if not favorited
        throw checkError;
      }

      if (existing) {
        // Already favorited, return existing
        return { data: existing, error: null };
      }

      // Create favorite
      const { data: favorite, error } = await supabase
        .from('favorites')
        .insert(favoriteData)
        .select()
        .single();

      if (error) throw error;
      return { data: favorite, error: null };
    } catch (error) {
      return { data: null, error };
    }
  },

  /**
   * Remove a favorite by ID
   */
  async removeFavorite(id: string) {
    try {
      const { error } = await supabase.from('favorites').delete().eq('id', id);

      if (error) throw error;
      return { data: { success: true }, error: null };
    } catch (error) {
      return { data: null, error };
    }
  },

  /**
   * Remove a favorite by type and item ID
   */
  async removeFavoriteByItem(userId: string, type: FavoriteType, itemId: string) {
    try {
      let query = supabase
        .from('favorites')
        .delete()
        .eq('user_id', userId)
        .eq('favorite_type', type);

      switch (type) {
        case 'barber':
          query = query.eq('barber_id', itemId);
          break;
        case 'shop':
          query = query.eq('shop_id', itemId);
          break;
        case 'service':
          query = query.eq('service_id', itemId);
          break;
      }

      const { error } = await query;

      if (error) throw error;
      return { data: { success: true }, error: null };
    } catch (error) {
      return { data: null, error };
    }
  },

  /**
   * Check if an item is favorited
   */
  async isFavorite(userId: string, type: FavoriteType, id: string) {
    try {
      let query = supabase
        .from('favorites')
        .select('id')
        .eq('user_id', userId)
        .eq('favorite_type', type);

      switch (type) {
        case 'barber':
          query = query.eq('barber_id', id);
          break;
        case 'shop':
          query = query.eq('shop_id', id);
          break;
        case 'service':
          query = query.eq('service_id', id);
          break;
      }

      const { data, error } = await query.single();

      if (error && error.code === 'PGRST116') {
        // Not found = not favorited
        return { data: false, error: null };
      }

      if (error) throw error;
      return { data: !!data, error: null };
    } catch (error) {
      return { data: false, error };
    }
  },
};

