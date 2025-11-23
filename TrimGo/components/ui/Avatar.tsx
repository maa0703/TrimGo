import React, { useState } from 'react';
import { View, StyleSheet, TouchableOpacity, ActivityIndicator, Alert } from 'react-native';
import { Avatar as PaperAvatar, IconButton, Menu } from 'react-native-paper';
import { Colors } from '@/constants/Colors';
import { pickImage, takePhoto, uploadUserAvatar } from '@/services/storage/imageUpload';
import { supabase } from '@/services/supabase/client';
import { useAuth } from '@/context/AuthContext';

interface AvatarProps {
  size?: number;
  uri?: string | null;
  userId?: string;
  editable?: boolean;
  onUploadComplete?: (url: string) => void;
  name?: string; // For displaying initials
}

/**
 * Avatar Component
 * Displays user avatar with optional upload functionality
 */
export function Avatar({
  size = 80,
  uri,
  userId,
  editable = false,
  onUploadComplete,
  name,
}: AvatarProps) {
  const { user, refreshProfile, profile } = useAuth();
  const [uploading, setUploading] = useState(false);
  const [menuVisible, setMenuVisible] = useState(false);
  
  // Get initials from name prop or profile
  const getInitials = (): string => {
    if (name) {
      const parts = name.trim().split(' ');
      if (parts.length >= 2) {
        return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
      }
      return parts[0][0].toUpperCase();
    }
    if (profile?.first_name && profile?.last_name) {
      return `${profile.first_name[0]}${profile.last_name[0]}`.toUpperCase();
    }
    if (profile?.first_name) {
      return profile.first_name[0].toUpperCase();
    }
    return '?';
  };
  
  const avatarLabelStyle = {
    color: Colors.text.primary,
    fontSize: size * 0.4,
  };

  // Use provided userId or current user's ID
  const targetUserId = userId || user?.id;

  const handleImagePicker = async (useCamera: boolean = false) => {
    if (!targetUserId) {
      Alert.alert('Error', 'User ID is required');
      return;
    }

    setMenuVisible(false);
    setUploading(true);

    try {
      let result;
      if (useCamera) {
        result = await takePhoto();
      } else {
        result = await pickImage();
      }

      if (result.canceled) {
        setUploading(false);
        return;
      }

      const imageUri = result.assets[0]?.uri;
      if (!imageUri) {
        throw new Error('No image selected');
      }

      // Upload image
      const uploadResult = await uploadUserAvatar(targetUserId, imageUri);

      if (uploadResult.error) {
        throw uploadResult.error;
      }

      // Update user profile with new avatar URL
      const { error: updateError } = await supabase
        .from('users')
        .update({ avatar_url: uploadResult.url })
        .eq('id', targetUserId);

      if (updateError) {
        throw updateError;
      }

      // Refresh profile to get updated avatar
      await refreshProfile();

      // Notify parent component
      if (onUploadComplete) {
        onUploadComplete(uploadResult.url);
      }

      Alert.alert('Success', 'Avatar updated successfully');
    } catch (error: any) {
      console.error('Error uploading avatar:', error);
      Alert.alert('Error', error.message || 'Failed to upload avatar');
    } finally {
      setUploading(false);
    }
  };

  const showImagePickerMenu = () => {
    setMenuVisible(true);
  };

  return (
    <View style={styles.container}>
      <TouchableOpacity
        onPress={editable ? showImagePickerMenu : undefined}
        disabled={!editable || uploading}
        activeOpacity={editable ? 0.7 : 1}
      >
        {uri ? (
          <PaperAvatar.Image
            size={size}
            source={{ uri }}
            style={styles.avatar}
          />
        ) : (
          <PaperAvatar.Text
            size={size}
            label={getInitials()}
            style={[styles.avatar, { backgroundColor: Colors.background.secondary }]}
            labelStyle={avatarLabelStyle}
          />
        )}
        {uploading && (
          <View style={[styles.overlay, { width: size, height: size, borderRadius: size / 2 }]}>
            <ActivityIndicator size="small" color={Colors.primary.gold} />
          </View>
        )}
        {editable && !uploading && (
          <View style={[styles.editIcon, { bottom: size * 0.1, right: size * 0.1 }]}>
            <IconButton
              icon="camera"
              size={size * 0.25}
              iconColor={Colors.primary.gold}
              style={styles.editButton}
            />
          </View>
        )}
      </TouchableOpacity>

      {editable && (
        <Menu
          visible={menuVisible}
          onDismiss={() => setMenuVisible(false)}
          anchor={
            <View style={styles.menuAnchor} />
          }
          contentStyle={styles.menuContent}
        >
          <Menu.Item
            onPress={() => handleImagePicker(false)}
            title="Choose from Library"
            leadingIcon="image"
          />
          <Menu.Item
            onPress={() => handleImagePicker(true)}
            title="Take Photo"
            leadingIcon="camera"
          />
        </Menu>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    position: 'relative',
  },
  avatar: {
    backgroundColor: Colors.background.secondary,
  },
  overlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  editIcon: {
    position: 'absolute',
    backgroundColor: Colors.background.primary,
    borderRadius: 20,
    borderWidth: 2,
    borderColor: Colors.primary.gold,
  },
  editButton: {
    margin: 0,
  },
  menuAnchor: {
    width: 0,
    height: 0,
  },
  menuContent: {
    backgroundColor: Colors.background.secondary,
  },
});

