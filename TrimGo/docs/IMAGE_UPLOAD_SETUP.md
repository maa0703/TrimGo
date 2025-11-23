# Image Upload & Display Setup

This document explains the image upload and display functionality that has been added to your TrimGo app.

## ✅ What's Been Added

### 1. Image Upload Service (`services/storage/imageUpload.ts`)
- Complete image upload functionality for all storage buckets
- Support for picking images from gallery or taking photos
- Functions for uploading user avatars, barber avatars, gallery photos, and review photos
- Error handling and permission management

### 2. Avatar Component (`components/ui/Avatar.tsx`)
- Reusable avatar component with upload functionality
- Displays user avatar or initials if no image
- Editable mode with camera icon overlay
- Menu to choose between gallery or camera
- Automatic profile refresh after upload

### 3. Image Viewer Component (`components/ui/ImageViewer.tsx`)
- Full-screen image viewer modal
- For displaying gallery photos and review images

### 4. Updated Screens
- **Profile Screen**: Now displays avatar with upload capability
- **Home Screen**: Shows user avatar in header

## 🚀 How to Use

### Display Avatar (Read-only)
```tsx
import { Avatar } from '@/components/ui/Avatar';

<Avatar
  size={80}
  uri={user.avatar_url}
  editable={false}
/>
```

### Display Avatar with Upload
```tsx
<Avatar
  size={100}
  uri={profile?.avatar_url}
  editable={true}
  name={`${profile.first_name} ${profile.last_name}`}
  onUploadComplete={(url) => {
    console.log('Avatar uploaded:', url);
  }}
/>
```

### Upload Images Programmatically
```tsx
import { uploadUserAvatar, pickImage } from '@/services/storage/imageUpload';

// Pick and upload avatar
const result = await pickImage();
if (!result.canceled) {
  const uploadResult = await uploadUserAvatar(userId, result.assets[0].uri);
  if (!uploadResult.error) {
    console.log('Uploaded to:', uploadResult.url);
  }
}
```

### Display Images in Gallery
```tsx
import { ImageViewer } from '@/components/ui/ImageViewer';

const [viewerVisible, setViewerVisible] = useState(false);

<ImageViewer
  uri={imageUrl}
  visible={viewerVisible}
  onDismiss={() => setViewerVisible(false)}
  title="Gallery Photo"
/>
```

## 📁 File Structure

```
TrimGo/
├── services/
│   └── storage/
│       └── imageUpload.ts          # Image upload service
├── components/
│   └── ui/
│       ├── Avatar.tsx              # Avatar component
│       ├── ImageViewer.tsx        # Image viewer modal
│       └── index.ts               # Exports
└── app/
    └── (tabs)/
        ├── profile.tsx             # Updated with avatar
        └── index.tsx               # Updated with avatar in header
```

## 🔧 Setup Requirements

### 1. Storage Buckets
Make sure you've run the storage setup SQL:
- Go to Supabase Dashboard → SQL Editor
- Run `supabase/storage/001_setup_storage_buckets.sql`

### 2. Permissions
The app will automatically request:
- Camera permissions (when taking photos)
- Media library permissions (when picking images)

### 3. Environment Variables
Ensure your `.env` file has:
```env
EXPO_PUBLIC_SUPABASE_URL=your_supabase_url
EXPO_PUBLIC_SUPABASE_ANON_KEY=your_supabase_anon_key
```

## 📸 Storage Buckets Used

1. **`avatars`** - User profile pictures
   - Path: `{user_id}/avatar.{ext}`
   - Size limit: 5MB

2. **`barber-avatars`** - Barber profile pictures
   - Path: `{barber_id}/avatar.{ext}`
   - Size limit: 5MB

3. **`barber-gallery`** - Barber portfolio photos
   - Path: `{barber_id}/{image_id}.{ext}`
   - Size limit: 10MB

4. **`review-photos`** - Review photos
   - Path: `{review_id}/{image_id}.{ext}`
   - Size limit: 10MB

5. **`qr-codes`** - QR codes
   - Path: `{barber_id}/qr-code.{ext}`
   - Size limit: 1MB

## 🎨 Features

### Avatar Component Features
- ✅ Automatic initials display when no image
- ✅ Upload from gallery or camera
- ✅ Loading indicator during upload
- ✅ Error handling with user-friendly alerts
- ✅ Automatic profile refresh after upload
- ✅ Gold camera icon overlay when editable

### Image Upload Service Features
- ✅ Permission handling
- ✅ Image picker integration
- ✅ Camera integration
- ✅ Multiple bucket support
- ✅ Error handling
- ✅ Public URL generation

## 🐛 Troubleshooting

### "Permission denied" Error
- Check that you've granted camera/media library permissions
- The app will request permissions automatically

### "Bucket not found" Error
- Make sure you've run the storage setup SQL
- Verify buckets exist in Supabase Dashboard → Storage

### "Upload failed" Error
- Check file size (must be under bucket limit)
- Verify file type (JPEG, PNG, WebP only)
- Check network connection
- Verify Supabase credentials in `.env`

### Avatar not updating
- The component automatically refreshes the profile
- If it doesn't update, check that `refreshProfile()` is working
- Verify the avatar_url was saved in the database

## 📝 Next Steps

1. **Test the upload functionality**
   - Go to Profile screen
   - Tap the avatar
   - Choose an image and upload

2. **Add avatar to other screens**
   - Use the `<Avatar>` component anywhere you need to display user images

3. **Implement gallery uploads**
   - Use `uploadBarberGalleryPhoto()` for barber portfolios
   - Use `uploadReviewPhoto()` for review photos

4. **Add image viewing**
   - Use `<ImageViewer>` for full-screen image viewing
   - Useful for gallery photos and review images

## 💡 Tips

- Images are automatically optimized (quality: 0.8)
- Avatars are cropped to square (1:1 aspect ratio)
- All images are publicly accessible (for viewing)
- Uploads are restricted to authenticated users
- Users can only upload their own avatars

