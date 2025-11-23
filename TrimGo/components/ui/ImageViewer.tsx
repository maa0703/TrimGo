import React from 'react';
import { View, StyleSheet, Image, TouchableOpacity } from 'react-native';
import { Modal, Portal, Text } from 'react-native-paper';
import { Colors } from '@/constants/Colors';

interface ImageViewerProps {
  uri: string;
  visible: boolean;
  onDismiss: () => void;
  title?: string;
}

/**
 * Image Viewer Component
 * Full-screen image viewer modal
 */
export function ImageViewer({ uri, visible, onDismiss, title }: ImageViewerProps) {
  return (
    <Portal>
      <Modal
        visible={visible}
        onDismiss={onDismiss}
        contentContainerStyle={styles.container}
      >
        <View style={styles.header}>
          {title && (
            <Text variant="titleMedium" style={styles.title}>
              {title}
            </Text>
          )}
          <TouchableOpacity onPress={onDismiss} style={styles.closeButton}>
            <Text style={styles.closeText}>✕</Text>
          </TouchableOpacity>
        </View>
        <Image
          source={{ uri }}
          style={styles.image}
          resizeMode="contain"
        />
      </Modal>
    </Portal>
  );
}

const styles = StyleSheet.create({
  container: {
    backgroundColor: Colors.background.primary,
    padding: 0,
    margin: 0,
    flex: 1,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 16,
    backgroundColor: Colors.background.secondary,
  },
  title: {
    color: Colors.text.primary,
    flex: 1,
  },
  closeButton: {
    padding: 8,
    marginLeft: 16,
  },
  closeText: {
    color: Colors.text.primary,
    fontSize: 24,
    fontWeight: 'bold',
  },
  image: {
    flex: 1,
    width: '100%',
  },
});

