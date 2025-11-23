import { View, StyleSheet, ScrollView } from 'react-native';
import { Text, Button } from 'react-native-paper';
import { useRouter } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { Colors } from '@/constants/Colors';
import { Config } from '@/constants/Config';
import { useAuth } from '@/context/AuthContext';
import { Avatar } from '@/components/ui/Avatar';

/**
 * Main Dashboard (Home Screen)
 */
export default function HomeScreen() {
  const router = useRouter();
  const { profile } = useAuth();

  return (
    <View style={styles.container}>
      <StatusBar style="light" />
      <ScrollView 
        style={styles.scrollView}
        contentContainerStyle={styles.scrollContent}
      >
        {/* Header Section */}
        <View style={styles.header}>
          <View style={styles.headerTop}>
            <View style={styles.headerText}>
              <Text variant="headlineMedium" style={styles.greeting}>
                Welcome{profile?.first_name ? `, ${profile.first_name}` : ''}!
              </Text>
              <Text variant="bodyLarge" style={styles.subtitle}>
                {Config.app.tagline}
              </Text>
            </View>
            <Avatar
              size={50}
              uri={profile?.avatar_url}
              editable={false}
            />
          </View>
        </View>

        {/* Address Selector Section */}
        <View style={styles.section}>
          <View style={styles.addressCard}>
            <Text variant="bodyMedium" style={styles.addressLabel}>
              Deliver to:
            </Text>
            <Text variant="bodyLarge" style={styles.addressText}>
              {profile?.default_address_id 
                ? 'Your Address' // TODO: Load actual address
                : 'Add an address'}
            </Text>
            <Button
              mode="text"
              onPress={() => {
                // TODO: Navigate to address selector
              }}
              textColor={Colors.primary.gold}
              compact
            >
              Change
            </Button>
          </View>
        </View>

        {/* Service Mode Switch */}
        <View style={styles.section}>
          <Text variant="titleLarge" style={styles.sectionTitle}>
            Choose Service Type
          </Text>
          <View style={styles.modeContainer}>
            <Button
              mode="contained"
              onPress={() => {}}
              buttonColor={Colors.primary.gold}
              textColor={Colors.background.primary}
              style={styles.modeButton}
            >
              At-Home Haircut
            </Button>
            <Button
              mode="outlined"
              onPress={() => {}}
              textColor={Colors.primary.gold}
              style={[styles.modeButton, { borderColor: Colors.primary.gold }]}
            >
              In-Shop Haircut
            </Button>
          </View>
        </View>

        {/* Categories Section */}
        <View style={styles.section}>
          <Text variant="titleLarge" style={styles.sectionTitle}>
            Categories
          </Text>
          <ScrollView 
            horizontal 
            showsHorizontalScrollIndicator={false}
            style={styles.categoriesScroll}
            contentContainerStyle={styles.categoriesContent}
          >
            {['Fades', 'Beard Trim', 'Classic Cuts', 'Premium Cuts', 'Kids Cuts', 'Add-ons'].map(
              (category) => (
                <Button
                  key={category}
                  mode="outlined"
                  onPress={() => {}}
                  textColor={Colors.text.primary}
                  style={[styles.categoryChip, { borderColor: Colors.neutral.coolGray }]}
                >
                  {category}
                </Button>
              )
            )}
          </ScrollView>
        </View>

        {/* Barbers Section */}
        <View style={styles.section}>
          <Text variant="titleLarge" style={styles.sectionTitle}>
            Barbers Near You
          </Text>
          <View style={styles.placeholderCard}>
            <Text style={styles.placeholderText}>
              Barber listings will appear here
            </Text>
            <Button
              mode="contained"
              onPress={() => router.push('/booking/new')}
              buttonColor={Colors.primary.gold}
              textColor={Colors.background.primary}
              style={styles.ctaButton}
            >
              Explore Barbers
            </Button>
          </View>
        </View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.background.primary,
  },
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    padding: 16,
  },
  header: {
    marginTop: 20,
    marginBottom: 24,
  },
  headerTop: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  headerText: {
    flex: 1,
    marginRight: 16,
  },
  greeting: {
    color: Colors.text.primary,
    fontWeight: 'bold',
    marginBottom: 8,
  },
  subtitle: {
    color: Colors.text.secondary,
  },
  section: {
    marginBottom: 32,
  },
  sectionTitle: {
    color: Colors.text.primary,
    fontWeight: '600',
    marginBottom: 16,
  },
  addressCard: {
    backgroundColor: Colors.background.secondary,
    borderRadius: 12,
    padding: 16,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  addressLabel: {
    color: Colors.text.secondary,
    marginRight: 8,
  },
  addressText: {
    color: Colors.text.primary,
    flex: 1,
  },
  modeContainer: {
    flexDirection: 'row',
    gap: 12,
  },
  modeButton: {
    flex: 1,
    borderRadius: 12,
  },
  categoriesScroll: {
    marginHorizontal: -16,
  },
  categoriesContent: {
    paddingHorizontal: 16,
    gap: 12,
  },
  categoryChip: {
    borderRadius: 20,
    marginRight: 8,
  },
  placeholderCard: {
    backgroundColor: Colors.background.secondary,
    borderRadius: 12,
    padding: 32,
    alignItems: 'center',
    justifyContent: 'center',
    minHeight: 200,
  },
  placeholderText: {
    color: Colors.text.secondary,
    marginBottom: 16,
    textAlign: 'center',
  },
  ctaButton: {
    borderRadius: 12,
  },
});

