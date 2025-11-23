import { supabase } from '@/services/supabase/client';
import * as ImagePicker from 'expo-image-picker';

/**
 * Image Upload Service
 * Handles uploading images to Supabase Storage
 */

export type BucketType = 'avatars' | 'barber-avatars' | 'barber-gallery' | 'review-photos' | 'qr-codes';

export interface UploadResult {
  url: string;
  path: string;
  error?: Error;
}

/**
 * Request image picker permissions
 */
export async function requestImagePickerPermissions(): Promise<boolean> {
  const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();
  return status === 'granted';
}

/**
 * Pick an image from the device
 */
export async function pickImage(options?: ImagePicker.ImagePickerOptions): Promise<ImagePicker.ImagePickerResult> {
  const hasPermission = await requestImagePickerPermissions();
  if (!hasPermission) {
    throw new Error('Permission to access media library is required');
  }

  return await ImagePicker.launchImageLibraryAsync({
    mediaTypes: ImagePicker.MediaTypeOptions.Images,
    allowsEditing: true,
    aspect: [1, 1], // Square aspect ratio for avatars
    quality: 0.8,
    ...options,
  });
}

/**
 * Take a photo with the camera
 */
export async function takePhoto(options?: ImagePicker.ImagePickerOptions): Promise<ImagePicker.ImagePickerResult> {
  const { status } = await ImagePicker.requestCameraPermissionsAsync();
  if (status !== 'granted') {
    throw new Error('Permission to access camera is required');
  }

  return await ImagePicker.launchCameraAsync({
    mediaTypes: ImagePicker.MediaTypeOptions.Images,
    allowsEditing: true,
    aspect: [1, 1],
    quality: 0.8,
    ...options,
  });
}

/**
 * Upload image to Supabase Storage
 */
export async function uploadImage(
  bucket: BucketType,
  path: string,
  file: Blob | File | { uri: string; type?: string; name?: string }
): Promise<UploadResult> {
  try {
    let fileData: Blob | File;

    // Handle different file types
    if (file instanceof Blob || file instanceof File) {
      fileData = file;
    } else if (file.uri) {
      // For React Native, convert URI to blob
      // Create a FormData-like structure for React Native
      const filename = file.name || path.split('/').pop() || 'image.jpg';
      const match = /\.(\w+)$/.exec(filename);
      const type = match ? `image/${match[1]}` : 'image/jpeg';
      
      // Fetch the image and convert to blob
      const response = await fetch(file.uri);
      fileData = await response.blob();
    } else {
      throw new Error('Invalid file format');
    }

    // Upload to Supabase Storage
    const { data, error } = await supabase.storage
      .from(bucket)
      .upload(path, fileData, {
        cacheControl: '3600',
        upsert: true, // Replace existing file
        contentType: fileData.type || 'image/jpeg',
      });

    if (error) {
      throw error;
    }

    // Get public URL
    const { data: { publicUrl } } = supabase.storage
      .from(bucket)
      .getPublicUrl(data.path);

    return {
      url: publicUrl,
      path: data.path,
    };
  } catch (error) {
    return {
      url: '',
      path: '',
      error: error as Error,
    };
  }
}

/**
 * Upload user avatar
 */
export async function uploadUserAvatar(
  userId: string,
  imageUri: string
): Promise<UploadResult> {
  const fileExt = imageUri.split('.').pop() || 'jpg';
  const fileName = `${userId}/avatar.${fileExt}`;

  return await uploadImage('avatars', fileName, { uri: imageUri });
}

/**
 * Upload barber avatar
 */
export async function uploadBarberAvatar(
  barberId: string,
  imageUri: string
): Promise<UploadResult> {
  const fileExt = imageUri.split('.').pop() || 'jpg';
  const fileName = `${barberId}/avatar.${fileExt}`;

  return await uploadImage('barber-avatars', fileName, { uri: imageUri });
}

/**
 * Upload barber gallery photo
 */
export async function uploadBarberGalleryPhoto(
  barberId: string,
  imageId: string,
  imageUri: string
): Promise<UploadResult> {
  const fileExt = imageUri.split('.').pop() || 'jpg';
  const fileName = `${barberId}/${imageId}.${fileExt}`;

  return await uploadImage('barber-gallery', fileName, { uri: imageUri });
}

/**
 * Upload review photo
 */
export async function uploadReviewPhoto(
  reviewId: string,
  imageId: string,
  imageUri: string
): Promise<UploadResult> {
  const fileExt = imageUri.split('.').pop() || 'jpg';
  const fileName = `${reviewId}/${imageId}.${fileExt}`;

  return await uploadImage('review-photos', fileName, { uri: imageUri });
}

/**
 * Delete image from storage
 */
export async function deleteImage(
  bucket: BucketType,
  path: string
): Promise<{ error: Error | null }> {
  const { error } = await supabase.storage
    .from(bucket)
    .remove([path]);

  return { error };
}

/**
 * Get public URL for an image
 */
export function getImageUrl(bucket: BucketType, path: string): string {
  const { data: { publicUrl } } = supabase.storage
    .from(bucket)
    .getPublicUrl(path);

  return publicUrl;
}

