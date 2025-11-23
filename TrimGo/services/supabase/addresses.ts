import { supabase } from './client';
import { Database } from '@/types/database';

/**
 * Address Service
 * Handles address management operations
 */

type Address = Database['public']['Tables']['addresses']['Row'];
type AddressInsert = Database['public']['Tables']['addresses']['Insert'];
type AddressUpdate = Database['public']['Tables']['addresses']['Update'];

export interface CreateAddressData {
  user_id: string;
  label: string;
  street_address: string;
  city: string;
  postal_code: string;
  country: string;
  latitude: number;
  longitude: number;
  is_default?: boolean;
}

export const addressService = {
  /**
   * Get all addresses for a user
   */
  async getUserAddresses(userId: string) {
    try {
      const { data, error } = await supabase
        .from('addresses')
        .select('*')
        .eq('user_id', userId)
        .order('is_default', { ascending: false })
        .order('created_at', { ascending: false });

      if (error) throw error;
      return { data, error: null };
    } catch (error) {
      return { data: null, error };
    }
  },

  /**
   * Create a new address
   */
  async createAddress(data: CreateAddressData) {
    try {
      // Validate required fields
      if (
        !data.user_id ||
        !data.label ||
        !data.street_address ||
        !data.city ||
        !data.postal_code ||
        !data.country ||
        data.latitude === undefined ||
        data.longitude === undefined
      ) {
        throw new Error('Missing required address fields');
      }

      // If this is set as default, unset other defaults
      if (data.is_default) {
        await supabase
          .from('addresses')
          .update({ is_default: false })
          .eq('user_id', data.user_id)
          .eq('is_default', true);
      }

      const addressData: AddressInsert = {
        user_id: data.user_id,
        label: data.label,
        street_address: data.street_address,
        city: data.city,
        postal_code: data.postal_code,
        country: data.country,
        latitude: data.latitude,
        longitude: data.longitude,
        is_default: data.is_default || false,
      };

      const { data: address, error } = await supabase
        .from('addresses')
        .insert(addressData)
        .select()
        .single();

      if (error) throw error;

      // Update user's default_address_id if this is the default
      if (data.is_default) {
        await supabase
          .from('users')
          .update({ default_address_id: address.id })
          .eq('id', data.user_id);
      }

      return { data: address, error: null };
    } catch (error) {
      return { data: null, error };
    }
  },

  /**
   * Update an address
   */
  async updateAddress(id: string, data: Partial<CreateAddressData>) {
    try {
      // Get current address to check user_id
      const { data: currentAddress, error: fetchError } = await supabase
        .from('addresses')
        .select('user_id, is_default')
        .eq('id', id)
        .single();

      if (fetchError) throw fetchError;
      if (!currentAddress) {
        throw new Error('Address not found');
      }

      // If setting as default, unset other defaults
      if (data.is_default && !currentAddress.is_default) {
        await supabase
          .from('addresses')
          .update({ is_default: false })
          .eq('user_id', currentAddress.user_id)
          .eq('is_default', true)
          .neq('id', id);
      }

      const updateData: AddressUpdate = {
        ...(data.label && { label: data.label }),
        ...(data.street_address && { street_address: data.street_address }),
        ...(data.city && { city: data.city }),
        ...(data.postal_code && { postal_code: data.postal_code }),
        ...(data.country && { country: data.country }),
        ...(data.latitude !== undefined && { latitude: data.latitude }),
        ...(data.longitude !== undefined && { longitude: data.longitude }),
        ...(data.is_default !== undefined && { is_default: data.is_default }),
        updated_at: new Date().toISOString(),
      };

      const { data: address, error } = await supabase
        .from('addresses')
        .update(updateData)
        .eq('id', id)
        .select()
        .single();

      if (error) throw error;

      // Update user's default_address_id if this is now the default
      if (data.is_default) {
        await supabase
          .from('users')
          .update({ default_address_id: id })
          .eq('id', currentAddress.user_id);
      }

      return { data: address, error: null };
    } catch (error) {
      return { data: null, error };
    }
  },

  /**
   * Delete an address
   */
  async deleteAddress(id: string) {
    try {
      // Get address to check if it's default
      const { data: address, error: fetchError } = await supabase
        .from('addresses')
        .select('user_id, is_default')
        .eq('id', id)
        .single();

      if (fetchError) throw fetchError;
      if (!address) {
        throw new Error('Address not found');
      }

      // Delete the address
      const { error } = await supabase.from('addresses').delete().eq('id', id);

      if (error) throw error;

      // If it was the default, clear user's default_address_id
      if (address.is_default) {
        await supabase
          .from('users')
          .update({ default_address_id: null })
          .eq('id', address.user_id);
      }

      return { data: { success: true }, error: null };
    } catch (error) {
      return { data: null, error };
    }
  },

  /**
   * Set an address as the default for a user
   */
  async setDefaultAddress(userId: string, addressId: string) {
    try {
      // Verify address belongs to user
      const { data: address, error: fetchError } = await supabase
        .from('addresses')
        .select('user_id')
        .eq('id', addressId)
        .single();

      if (fetchError) throw fetchError;
      if (!address || address.user_id !== userId) {
        throw new Error('Address not found or does not belong to user');
      }

      // Unset other defaults
      await supabase
        .from('addresses')
        .update({ is_default: false })
        .eq('user_id', userId)
        .eq('is_default', true);

      // Set this address as default
      const { data: updatedAddress, error } = await supabase
        .from('addresses')
        .update({ is_default: true, updated_at: new Date().toISOString() })
        .eq('id', addressId)
        .select()
        .single();

      if (error) throw error;

      // Update user's default_address_id
      await supabase
        .from('users')
        .update({ default_address_id: addressId })
        .eq('id', userId);

      return { data: updatedAddress, error: null };
    } catch (error) {
      return { data: null, error };
    }
  },
};

