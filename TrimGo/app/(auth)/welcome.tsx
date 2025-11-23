import { View, StyleSheet, Text } from 'react-native';
import { useRouter } from 'expo-router';
import { Button } from 'react-native-paper';
import { StatusBar } from 'expo-status-bar';
import { Colors } from '@/constants/Colors';
import { Config } from '@/constants/Config';

/**
 * Welcome Screen
 * Entry point for authentication
 */
export default function WelcomeScreen() {
  const router = useRouter();

  return (
    <View style={styles.container}>
      <StatusBar style="light" />
      
      {/* Logo Section */}
      <View style={styles.logoSection}>
        <Text style={styles.logoText}>TrimGo</Text>
        <Text style={styles.tagline}>{Config.app.tagline}</Text>
      </View>

      {/* Action Buttons */}
      <View style={styles.actionsSection}>
        <Button
          mode="contained"
          onPress={() => router.push('/(auth)/signup')}
          buttonColor={Colors.primary.gold}
          textColor={Colors.background.primary}
          style={styles.button}
          contentStyle={styles.buttonContent}
          labelStyle={styles.buttonLabel}
        >
          Sign Up
        </Button>

        <Button
          mode="outlined"
          onPress={() => router.push('/(auth)/login')}
          textColor={Colors.primary.gold}
          style={[styles.button, { borderColor: Colors.primary.gold }]}
          contentStyle={styles.buttonContent}
          labelStyle={styles.buttonLabel}
        >
          Log In
        </Button>

        <Button
          mode="text"
          onPress={() => router.push('/(tabs)')}
          textColor={Colors.text.secondary}
          style={styles.guestButton}
        >
          Continue as Guest
        </Button>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.background.primary,
    paddingHorizontal: 24,
    paddingTop: 60,
    paddingBottom: 40,
  },
  logoSection: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  logoText: {
    fontSize: 56,
    fontWeight: 'bold',
    color: Colors.primary.gold,
    letterSpacing: 3,
    marginBottom: 16,
  },
  tagline: {
    fontSize: 18,
    color: Colors.text.secondary,
    letterSpacing: 1,
  },
  actionsSection: {
    gap: 16,
  },
  button: {
    borderRadius: 12,
  },
  buttonContent: {
    paddingVertical: 8,
  },
  buttonLabel: {
    fontSize: 16,
    fontWeight: '600',
  },
  guestButton: {
    marginTop: 8,
  },
});

