import { View, StyleSheet, ScrollView } from 'react-native';
import { Text, Button, Card } from 'react-native-paper';
import { useRouter } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { Colors } from '@/constants/Colors';
import { useAuth } from '@/context/AuthContext';
import { Avatar } from '@/components/ui/Avatar';

/**
 * Profile Screen
 */
export default function ProfileScreen() {
  const router = useRouter();
  const { profile, signOut } = useAuth();

  const handleSignOut = async () => {
    await signOut();
    router.replace('/(auth)/welcome');
  };

  return (
    <View style={styles.container}>
      <StatusBar style="light" />
      <ScrollView 
        style={styles.scrollView}
        contentContainerStyle={styles.scrollContent}
      >
        <Text variant="headlineMedium" style={styles.title}>
          Profile
        </Text>

        <Card style={styles.card}>
          <Card.Content style={styles.profileCardContent}>
            <View style={styles.avatarContainer}>
              <Avatar
                size={100}
                uri={profile?.avatar_url}
                editable={true}
                name={profile ? `${profile.first_name} ${profile.last_name}` : undefined}
              />
            </View>
            <View style={styles.profileInfo}>
              <Text variant="titleLarge" style={styles.cardTitle}>
                {profile?.first_name} {profile?.last_name}
              </Text>
              <Text variant="bodyMedium" style={styles.cardSubtitle}>
                {profile?.email}
              </Text>
              {profile?.phone && (
                <Text variant="bodyMedium" style={styles.cardSubtitle}>
                  {profile.phone}
                </Text>
              )}
            </View>
          </Card.Content>
        </Card>

        <Card style={styles.card}>
          <Card.Content>
            <Text variant="titleMedium" style={styles.sectionTitle}>
              Account Settings
            </Text>
            <Button
              mode="text"
              onPress={() => {}}
              textColor={Colors.text.primary}
              style={styles.menuItem}
            >
              Edit Profile
            </Button>
            <Button
              mode="text"
              onPress={() => {}}
              textColor={Colors.text.primary}
              style={styles.menuItem}
            >
              Payment Methods
            </Button>
            <Button
              mode="text"
              onPress={() => {}}
              textColor={Colors.text.primary}
              style={styles.menuItem}
            >
              Addresses
            </Button>
            <Button
              mode="text"
              onPress={() => {}}
              textColor={Colors.text.primary}
              style={styles.menuItem}
            >
              Notifications
            </Button>
          </Card.Content>
        </Card>

        {profile?.referral_code && (
          <Card style={styles.card}>
            <Card.Content>
              <Text variant="titleMedium" style={styles.sectionTitle}>
                Referral Code
              </Text>
              <Text variant="bodyLarge" style={styles.referralCode}>
                {profile.referral_code}
              </Text>
              <Text variant="bodySmall" style={styles.referralText}>
                Share this code with friends to earn credits!
              </Text>
            </Card.Content>
          </Card>
        )}

        <Button
          mode="contained"
          onPress={handleSignOut}
          buttonColor={Colors.semantic.error}
          textColor={Colors.text.primary}
          style={styles.signOutButton}
        >
          Sign Out
        </Button>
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
  title: {
    color: Colors.text.primary,
    fontWeight: 'bold',
    marginBottom: 24,
    marginTop: 20,
  },
  card: {
    backgroundColor: Colors.background.secondary,
    marginBottom: 16,
  },
  profileCardContent: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 8,
  },
  avatarContainer: {
    marginRight: 16,
  },
  profileInfo: {
    flex: 1,
  },
  cardTitle: {
    color: Colors.text.primary,
    fontWeight: 'bold',
    marginBottom: 4,
  },
  cardSubtitle: {
    color: Colors.text.secondary,
    marginBottom: 4,
  },
  sectionTitle: {
    color: Colors.text.primary,
    fontWeight: '600',
    marginBottom: 12,
  },
  menuItem: {
    justifyContent: 'flex-start',
    marginLeft: -12,
  },
  referralCode: {
    color: Colors.primary.gold,
    fontWeight: 'bold',
    fontSize: 20,
    letterSpacing: 2,
    marginBottom: 8,
  },
  referralText: {
    color: Colors.text.secondary,
  },
  signOutButton: {
    marginTop: 24,
    borderRadius: 12,
  },
});

