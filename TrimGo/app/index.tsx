import { useEffect } from 'react';
import { View, StyleSheet, Text } from 'react-native';
import { useRouter } from 'expo-router';
import { Colors } from '@/constants/Colors';
import { StatusBar } from 'expo-status-bar';
import { useAuth } from '@/context/AuthContext';

/**
 * Splash Screen
 * Premium navy background with gold logo
 */
export default function SplashScreen() {
  const router = useRouter();
  const { session, loading, profile } = useAuth();

  useEffect(() => {
    if (loading) return; // Wait for auth to finish loading
    
    const timer = setTimeout(() => {
      try {
        if (session) {
          // Check if onboarding is completed
          if (profile?.onboarding_completed) {
            router.replace('/(tabs)');
          } else {
            router.replace('/onboarding');
          }
        } else {
          router.replace('/(auth)/welcome');
        }
      } catch (error) {
        console.error('Navigation error:', error);
        // Fallback to welcome screen on error
        router.replace('/(auth)/welcome');
      }
    }, 2000);

    return () => clearTimeout(timer);
  }, [loading, session, profile, router]);

  return (
    <View style={styles.container}>
      <StatusBar style="light" />
      {/* Logo placeholder - replace with actual logo image */}
      <View style={styles.logoContainer}>
        <Text style={styles.logoText}>TrimGo</Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.primary.navy,
    alignItems: 'center',
    justifyContent: 'center',
  },
  logoContainer: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  logoText: {
    fontSize: 48,
    fontWeight: 'bold',
    color: Colors.primary.gold,
    letterSpacing: 2,
  },
});

