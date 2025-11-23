import { View, StyleSheet } from 'react-native';
import { Text } from 'react-native-paper';
import { StatusBar } from 'expo-status-bar';
import { Colors } from '@/constants/Colors';

/**
 * Favorites Screen
 */
export default function FavoritesScreen() {
  return (
    <View style={styles.container}>
      <StatusBar style="light" />
      <View style={styles.content}>
        <Text variant="headlineMedium" style={styles.title}>
          Favorites
        </Text>
        <Text variant="bodyLarge" style={styles.subtitle}>
          Your favorite barbers, shops, and services will appear here
        </Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.background.primary,
  },
  content: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 24,
  },
  title: {
    color: Colors.text.primary,
    fontWeight: 'bold',
    marginBottom: 8,
  },
  subtitle: {
    color: Colors.text.secondary,
    textAlign: 'center',
  },
});

