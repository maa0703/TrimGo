# Supabase Storage Setup for TrimGo

This directory contains SQL files to set up storage buckets for images and files in your TrimGo application.

## Overview

TrimGo uses Supabase Storage to store:
- **User avatars** - Profile pictures for users
- **Barber avatars** - Profile pictures for barbers
- **Barber gallery photos** - Portfolio/work photos for barbers
- **Review photos** - Photos attached to user reviews
- **QR codes** - QR codes for barber profiles

## Quick Start

1. **Open Supabase Dashboard**
   - Go to https://app.supabase.com
   - Select your project

2. **Open SQL Editor**
   - Click "SQL Editor" in the left sidebar
   - Click "New query"

3. **Run Storage Setup**
   - Copy and paste the contents of `001_setup_storage_buckets.sql`
   - Click "Run" (or press Ctrl+Enter)

4. **Verify Setup**
   - Go to "Storage" in the left sidebar
   - You should see 5 buckets: `avatars`, `barber-avatars`, `barber-gallery`, `review-photos`, `qr-codes`

## Storage Buckets

### 1. `avatars` - User Avatars
- **Public**: Yes (anyone can view)
- **Size Limit**: 5MB
- **Allowed Types**: JPEG, PNG, WebP
- **Path Structure**: `{user_id}/avatar.{ext}`
- **Access**: Users can upload/update/delete their own avatars

### 2. `barber-avatars` - Barber Avatars
- **Public**: Yes (anyone can view)
- **Size Limit**: 5MB
- **Allowed Types**: JPEG, PNG, WebP
- **Path Structure**: `{barber_id}/avatar.{ext}`
- **Access**: Barbers can upload/update/delete their own avatars

### 3. `barber-gallery` - Barber Gallery Photos
- **Public**: Yes (anyone can view)
- **Size Limit**: 10MB
- **Allowed Types**: JPEG, PNG, WebP
- **Path Structure**: `{barber_id}/{image_id}.{ext}`
- **Access**: Barbers can upload/update/delete their own gallery photos

### 4. `review-photos` - Review Photos
- **Public**: Yes (anyone can view)
- **Size Limit**: 10MB
- **Allowed Types**: JPEG, PNG, WebP
- **Path Structure**: `{review_id}/{image_id}.{ext}`
- **Access**: Users can upload/update/delete photos for their own reviews

### 5. `qr-codes` - QR Codes
- **Public**: Yes (anyone can view)
- **Size Limit**: 1MB
- **Allowed Types**: PNG, SVG
- **Path Structure**: `{barber_id}/qr-code.{ext}`
- **Access**: Barbers can upload/update/delete their own QR codes

## File Path Structure

When uploading files, organize them by ID:

```
avatars/
  └── {user_id}/
      └── avatar.jpg

barber-avatars/
  └── {barber_id}/
      └── avatar.jpg

barber-gallery/
  └── {barber_id}/
      ├── image-1.jpg
      ├── image-2.jpg
      └── ...

review-photos/
  └── {review_id}/
      ├── photo-1.jpg
      ├── photo-2.jpg
      └── ...

qr-codes/
  └── {barber_id}/
      └── qr-code.png
```

## Row Level Security (RLS)

All buckets have RLS policies that:
- ✅ Allow public read access (for viewing images)
- ✅ Restrict uploads to authenticated users
- ✅ Ensure users can only manage their own files
- ✅ Ensure barbers can only manage their own files

## Usage in Your App

### Upload User Avatar

```typescript
import { supabase } from '@/services/supabase/client';

const uploadAvatar = async (file: File, userId: string) => {
  const fileExt = file.name.split('.').pop();
  const fileName = `${userId}/avatar.${fileExt}`;
  
  const { data, error } = await supabase.storage
    .from('avatars')
    .upload(fileName, file, {
      cacheControl: '3600',
      upsert: true // Replace existing file
    });

  if (error) throw error;

  // Get public URL
  const { data: { publicUrl } } = supabase.storage
    .from('avatars')
    .getPublicUrl(fileName);

  return publicUrl;
};
```

### Upload Barber Gallery Photo

```typescript
const uploadGalleryPhoto = async (file: File, barberId: string, imageId: string) => {
  const fileExt = file.name.split('.').pop();
  const fileName = `${barberId}/${imageId}.${fileExt}`;
  
  const { data, error } = await supabase.storage
    .from('barber-gallery')
    .upload(fileName, file);

  if (error) throw error;

  const { data: { publicUrl } } = supabase.storage
    .from('barber-gallery')
    .getPublicUrl(fileName);

  return publicUrl;
};
```

### Get Public URL

```typescript
// Get public URL for an image
const getImageUrl = (bucket: string, path: string) => {
  const { data: { publicUrl } } = supabase.storage
    .from(bucket)
    .getPublicUrl(path);
  
  return publicUrl;
};

// Usage
const avatarUrl = getImageUrl('avatars', `${userId}/avatar.jpg`);
```

## Best Practices

### 1. Image Optimization
- Compress images before uploading
- Use WebP format when possible (better compression)
- Resize images to appropriate dimensions:
  - Avatars: 200x200px or 400x400px
  - Gallery photos: Max 1920x1080px
  - Review photos: Max 1920x1080px

### 2. File Naming
- Use consistent naming conventions
- Include user/barber ID in path for organization
- Use UUIDs for unique file names when needed

### 3. Error Handling
- Always check for upload errors
- Handle file size limit errors gracefully
- Validate file types before upload

### 4. Cleanup
- Delete old files when users update avatars
- Clean up gallery photos when barbers remove them
- Consider implementing automatic cleanup for orphaned files

## Troubleshooting

### "Bucket not found" Error
- Make sure you ran the storage setup SQL file
- Verify buckets exist in Storage dashboard

### "Policy violation" Error
- Check that user is authenticated
- Verify RLS policies are correctly set up
- Ensure file path matches the expected structure

### "File size limit exceeded" Error
- Compress images before uploading
- Check bucket file size limits
- Consider implementing client-side image compression

### "Invalid file type" Error
- Check allowed MIME types in bucket configuration
- Ensure file extension matches allowed types
- Validate file type before upload

## Manual Setup (Alternative)

If you prefer to set up buckets manually:

1. Go to **Storage** in Supabase Dashboard
2. Click **"New bucket"**
3. Configure each bucket:
   - Name: `avatars`, `barber-avatars`, etc.
   - Public: Enable for all buckets
   - File size limit: Set according to bucket type
   - Allowed MIME types: Add image types
4. Set up RLS policies manually in **Storage** → **Policies**

## Next Steps

After setting up storage:
1. Test image uploads in your app
2. Implement image upload components
3. Add image compression utilities
4. Set up image CDN if needed (Supabase provides this automatically)

## Security Notes

- All buckets are public for reading (images need to be accessible)
- Upload is restricted to authenticated users
- Users can only manage their own files
- Consider adding rate limiting for uploads in production
- Monitor storage usage to avoid unexpected costs

