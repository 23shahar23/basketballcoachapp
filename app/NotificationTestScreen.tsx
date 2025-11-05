import { useRouter } from 'expo-router';
import { ScrollView, StyleSheet, Text, TouchableOpacity, View, Alert } from 'react-native';
import { FontAwesome5, Ionicons } from '@expo/vector-icons';
import { useTheme } from '../contexts/ThemeContext';
import {
  requestNotificationPermissions,
  scheduleDailyWorkoutReminder,
  sendAchievementNotification,
  sendChallengeNotification,
  sendTeamUpdateNotification,
  scheduleWorkoutReminder,
  sendGameNotification,
  getScheduledNotifications,
  cancelAllNotifications,
} from '../utils/notifications';

export default function NotificationTestScreen() {
  const router = useRouter();
  const { theme } = useTheme();

  const testPermissions = async () => {
    const granted = await requestNotificationPermissions();
    Alert.alert(
      'Permissions',
      granted ? '✅ Notifications enabled!' : '❌ Notifications denied',
      [{ text: 'OK' }]
    );
  };

  const testAchievement = async () => {
    await sendAchievementNotification('First Basket', '🏀');
    Alert.alert('Success', 'Achievement notification sent!', [{ text: 'OK' }]);
  };

  const testChallenge = async () => {
    await sendChallengeNotification(
      'Daily Challenge',
      'Complete 50 free throws today!'
    );
    Alert.alert('Success', 'Challenge notification sent!', [{ text: 'OK' }]);
  };

  const testTeamUpdate = async () => {
    await sendTeamUpdateNotification(
      'Practice Tomorrow',
      'Team practice at 6 PM at the gym'
    );
    Alert.alert('Success', 'Team update sent!', [{ text: 'OK' }]);
  };

  const testWorkoutReminder = async () => {
    const now = new Date();
    const in5Seconds = new Date(now.getTime() + 5000);
    await scheduleWorkoutReminder('Shooting Practice', in5Seconds);
    Alert.alert('Success', 'Workout reminder scheduled in 5 seconds!', [{ text: 'OK' }]);
  };

  const testGameNotification = async () => {
    const now = new Date();
    const in10Seconds = new Date(now.getTime() + 10000);
    await sendGameNotification('Championship Game', in10Seconds, 'Lakers');
    Alert.alert('Success', 'Game notification scheduled in 10 seconds!', [{ text: 'OK' }]);
  };

  const testDailyReminder = async () => {
    await scheduleDailyWorkoutReminder(18, 0); // 6 PM daily
    Alert.alert('Success', 'Daily reminder set for 6 PM!', [{ text: 'OK' }]);
  };

  const viewScheduled = async () => {
    const scheduled = await getScheduledNotifications();
    Alert.alert(
      'Scheduled Notifications',
      `You have ${scheduled.length} scheduled notifications`,
      [{ text: 'OK' }]
    );
  };

  const clearAll = async () => {
    await cancelAllNotifications();
    Alert.alert('Success', 'All notifications cancelled!', [{ text: 'OK' }]);
  };

  const styles = createStyles(theme);

  return (
    <View style={[styles.container, { backgroundColor: theme.background }]}>
      {/* Header */}
      <View style={[styles.header, { backgroundColor: theme.headerBackground }]}>
        <TouchableOpacity style={styles.backButton} onPress={() => router.back()}>
          <Ionicons name="arrow-back" size={24} color={theme.headerText} />
        </TouchableOpacity>
        <Text style={[styles.headerTitle, { color: theme.headerText }]}>
          🔔 Test Notifications
        </Text>
        <View style={styles.headerSpacer} />
      </View>

      <ScrollView style={styles.scrollView} contentContainerStyle={styles.scrollContent}>
        {/* Info Banner */}
        <View style={[styles.infoBanner, { backgroundColor: `${theme.primary}15`, borderColor: `${theme.primary}80` }]}>
          <FontAwesome5 name="info-circle" size={20} color={theme.primary} />
          <Text style={[styles.infoText, { color: theme.text }]}>
            Test all notification types here. Make sure you've granted notification permissions first!
          </Text>
        </View>

        {/* Permissions Section */}
        <View style={[styles.section, { backgroundColor: theme.cardBackground }]}>
          <Text style={[styles.sectionTitle, { color: theme.text }]}>Setup</Text>

          <TouchableOpacity
            style={[styles.testButton, { backgroundColor: theme.primary }]}
            onPress={testPermissions}
          >
            <FontAwesome5 name="shield-alt" size={20} color="#FFFFFF" />
            <Text style={styles.buttonText}>Check Permissions</Text>
          </TouchableOpacity>
        </View>

        {/* Instant Notifications */}
        <View style={[styles.section, { backgroundColor: theme.cardBackground }]}>
          <Text style={[styles.sectionTitle, { color: theme.text }]}>
            Instant Notifications
          </Text>
          <Text style={[styles.sectionDescription, { color: theme.textSecondary }]}>
            These send immediately
          </Text>

          <TouchableOpacity
            style={[styles.testButton, { backgroundColor: '#10B981' }]}
            onPress={testAchievement}
          >
            <FontAwesome5 name="trophy" size={20} color="#FFFFFF" />
            <Text style={styles.buttonText}>Test Achievement</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={[styles.testButton, { backgroundColor: '#8B5CF6' }]}
            onPress={testChallenge}
          >
            <FontAwesome5 name="medal" size={20} color="#FFFFFF" />
            <Text style={styles.buttonText}>Test Challenge</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={[styles.testButton, { backgroundColor: '#3B82F6' }]}
            onPress={testTeamUpdate}
          >
            <FontAwesome5 name="users" size={20} color="#FFFFFF" />
            <Text style={styles.buttonText}>Test Team Update</Text>
          </TouchableOpacity>
        </View>

        {/* Scheduled Notifications */}
        <View style={[styles.section, { backgroundColor: theme.cardBackground }]}>
          <Text style={[styles.sectionTitle, { color: theme.text }]}>
            Scheduled Notifications
          </Text>
          <Text style={[styles.sectionDescription, { color: theme.textSecondary }]}>
            These schedule for later
          </Text>

          <TouchableOpacity
            style={[styles.testButton, { backgroundColor: '#F59E0B' }]}
            onPress={testWorkoutReminder}
          >
            <FontAwesome5 name="clock" size={20} color="#FFFFFF" />
            <Text style={styles.buttonText}>Workout in 5s</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={[styles.testButton, { backgroundColor: '#EF4444' }]}
            onPress={testGameNotification}
          >
            <FontAwesome5 name="basketball-ball" size={20} color="#FFFFFF" />
            <Text style={styles.buttonText}>Game in 10s</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={[styles.testButton, { backgroundColor: '#EC4899' }]}
            onPress={testDailyReminder}
          >
            <FontAwesome5 name="calendar" size={20} color="#FFFFFF" />
            <Text style={styles.buttonText}>Daily Reminder (6 PM)</Text>
          </TouchableOpacity>
        </View>

        {/* Management */}
        <View style={[styles.section, { backgroundColor: theme.cardBackground }]}>
          <Text style={[styles.sectionTitle, { color: theme.text }]}>Management</Text>

          <TouchableOpacity
            style={[styles.testButton, { backgroundColor: theme.textSecondary }]}
            onPress={viewScheduled}
          >
            <FontAwesome5 name="list" size={20} color="#FFFFFF" />
            <Text style={styles.buttonText}>View Scheduled</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={[styles.testButton, { backgroundColor: '#DC2626' }]}
            onPress={clearAll}
          >
            <FontAwesome5 name="trash" size={20} color="#FFFFFF" />
            <Text style={styles.buttonText}>Clear All</Text>
          </TouchableOpacity>
        </View>

        {/* Instructions */}
        <View style={[styles.section, { backgroundColor: theme.cardBackground }]}>
          <Text style={[styles.sectionTitle, { color: theme.text }]}>
            📱 How to Test
          </Text>
          <Text style={[styles.instructionText, { color: theme.textSecondary }]}>
            1. Click "Check Permissions" first{'\n'}
            2. Grant notification access when prompted{'\n'}
            3. Test instant notifications (appear immediately){'\n'}
            4. Test scheduled notifications (appear after delay){'\n'}
            5. Check your notification center!
          </Text>
        </View>
      </ScrollView>
    </View>
  );
}

const createStyles = (theme: any) => StyleSheet.create({
  container: {
    flex: 1,
  },
  header: {
    paddingTop: 50,
    paddingBottom: 16,
    paddingHorizontal: 16,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  backButton: {
    padding: 8,
  },
  headerTitle: {
    fontSize: 20,
    fontWeight: 'bold',
  },
  headerSpacer: {
    width: 40,
  },
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    padding: 16,
    paddingBottom: 40,
  },
  infoBanner: {
    borderRadius: 12,
    padding: 16,
    flexDirection: 'row',
    gap: 12,
    marginBottom: 20,
    borderWidth: 1,
  },
  infoText: {
    flex: 1,
    fontSize: 14,
    lineHeight: 20,
  },
  section: {
    borderRadius: 16,
    padding: 16,
    marginBottom: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    marginBottom: 8,
  },
  sectionDescription: {
    fontSize: 13,
    marginBottom: 12,
  },
  testButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    padding: 16,
    borderRadius: 12,
    gap: 10,
    marginBottom: 12,
  },
  buttonText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '600',
  },
  instructionText: {
    fontSize: 14,
    lineHeight: 24,
  },
});
