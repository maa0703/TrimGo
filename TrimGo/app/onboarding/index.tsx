import { useState, useRef } from 'react';
import { View, StyleSheet, ScrollView, Dimensions } from 'react-native';
import { Button, Text } from 'react-native-paper';
import { useRouter } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { Colors } from '@/constants/Colors';
import { useAuth } from '@/context/AuthContext';
import { authService } from '@/services/supabase/auth';

const { width } = Dimensions.get('window');

/**
 * Onboarding Flow
 * Multi-step introduction to TrimGo features
 */
const onboardingSteps = [
  {
    title: 'Book Barbers Instantly',
    description: 'Find and book verified barbers in your area with just a few taps.',
    icon: '✂️',
  },
  {
    title: 'Barbers Anytime Anywhere',
    description: 'Get professional haircuts at home or visit our partner barbershops.',
    icon: '🏠',
  },
  {
    title: 'At-Home or In-Shop',
    description: 'Choose the service that works best for you. Flexibility is key.',
    icon: '📍',
  },
  {
    title: 'Verified, Trusted Barbers',
    description: 'All our barbers are verified professionals with great reviews.',
    icon: '⭐',
  },
];

export default function OnboardingScreen() {
  const router = useRouter();
  const { refreshProfile, user } = useAuth();
  const [currentStep, setCurrentStep] = useState(0);
  const scrollViewRef = useRef<ScrollView>(null);

  const handleNext = () => {
    if (currentStep < onboardingSteps.length - 1) {
      const nextStep = currentStep + 1;
      setCurrentStep(nextStep);
      scrollViewRef.current?.scrollTo({ x: nextStep * width, animated: true });
    } else {
      handleComplete();
    }
  };

  const handleSkip = () => {
    handleComplete();
  };

  const handleComplete = async () => {
    try {
      // Mark onboarding as completed
      if (user) {
        await authService.updateProfile(user.id, { onboarding_completed: true });
      }
      
      // Refresh profile and navigate to main app
      await refreshProfile();
      router.replace('/(tabs)');
    } catch (error) {
      console.error('Error completing onboarding:', error);
      // Still navigate even if update fails
      router.replace('/(tabs)');
    }
  };

  return (
    <View style={styles.container}>
      <StatusBar style="light" />
      
      {/* Skip Button */}
      <View style={styles.skipContainer}>
        <Button
          mode="text"
          onPress={handleSkip}
          textColor={Colors.text.secondary}
          compact
        >
          Skip
        </Button>
      </View>

      {/* Content ScrollView */}
      <ScrollView
        ref={scrollViewRef}
        horizontal
        pagingEnabled
        scrollEnabled={false}
        showsHorizontalScrollIndicator={false}
        style={styles.scrollView}
      >
        {onboardingSteps.map((step, index) => (
          <View key={index} style={[styles.stepContainer, { width }]}>
            <View style={styles.iconContainer}>
              <Text style={styles.icon}>{step.icon}</Text>
            </View>
            <Text variant="headlineMedium" style={styles.title}>
              {step.title}
            </Text>
            <Text variant="bodyLarge" style={styles.description}>
              {step.description}
            </Text>
          </View>
        ))}
      </ScrollView>

      {/* Pagination Dots */}
      <View style={styles.pagination}>
        {onboardingSteps.map((_, index) => (
          <View
            key={index}
            style={[
              styles.dot,
              index === currentStep && styles.dotActive,
            ]}
          />
        ))}
      </View>

      {/* Action Buttons */}
      <View style={styles.actions}>
        {currentStep > 0 && (
          <Button
            mode="outlined"
            onPress={() => {
              const prevStep = currentStep - 1;
              setCurrentStep(prevStep);
              scrollViewRef.current?.scrollTo({ x: prevStep * width, animated: true });
            }}
            textColor={Colors.primary.gold}
            style={[styles.button, { borderColor: Colors.primary.gold }]}
          >
            Previous
          </Button>
        )}
        <Button
          mode="contained"
          onPress={handleNext}
          buttonColor={Colors.primary.gold}
          textColor={Colors.background.primary}
          style={[styles.button, styles.primaryButton]}
        >
          {currentStep === onboardingSteps.length - 1 ? 'Get Started' : 'Next'}
        </Button>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.background.primary,
  },
  skipContainer: {
    paddingTop: 60,
    paddingRight: 24,
    alignItems: 'flex-end',
  },
  scrollView: {
    flex: 1,
  },
  stepContainer: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 32,
  },
  iconContainer: {
    marginBottom: 40,
  },
  icon: {
    fontSize: 80,
  },
  title: {
    color: Colors.text.primary,
    fontWeight: 'bold',
    textAlign: 'center',
    marginBottom: 16,
  },
  description: {
    color: Colors.text.secondary,
    textAlign: 'center',
    lineHeight: 24,
  },
  pagination: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    gap: 8,
    paddingVertical: 20,
  },
  dot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: Colors.neutral.coolGray,
  },
  dotActive: {
    width: 24,
    backgroundColor: Colors.primary.gold,
  },
  actions: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingHorizontal: 24,
    paddingBottom: 40,
    gap: 12,
  },
  button: {
    flex: 1,
    borderRadius: 12,
  },
  primaryButton: {
    flex: 1,
  },
});

