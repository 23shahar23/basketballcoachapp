import { useRouter } from 'expo-router';
import { useState, useEffect } from 'react';
import { ScrollView, StyleSheet, Text, TouchableOpacity, View, Switch, Alert } from 'react-native';
import { FontAwesome5, Ionicons } from '@expo/vector-icons';
import { useTranslation } from 'react-i18next';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useTheme } from '../contexts/ThemeContext';

interface NotificationSettings {
  workoutReminders: boolean;
  gameNotifications: boolean;
  teamUpdates: boolean;
  challengeAlerts: boolean;
  achievementUnlocked: boolean;
  weeklyReport: boolean;
}

const DEFAULT_SETTINGS: NotificationSettings = {
  workoutReminders: true,
  gameNotifications: true,
  teamUpdates: true,
  challengeAlerts: true,
  achievementUnlocked: true,
  weeklyReport: false,
};

export default function NotificationsSettingsScreen() {
  const router = useRouter();
  const { t } = useTranslation();
  const { theme } = useTheme();
  const [settings, setSettings] = useState<NotificationSettings>(DEFAULT_SETTINGS);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadSettings();
  }, []);

  const loadSettings = async () => {
    try {
      const saved = await AsyncStorage.getItem('notificationSettings');
      if (saved) {
        setSettings(JSON.parse(saved));
      }
    } catch (error) {
      console.error('Error loading notification settings:', error);
    } finally {
      setLoading(false);
    }
  };

  const saveSettings = async (newSettings: NotificationSettings) => {
    try {
      await AsyncStorage.setItem('notificationSettings', JSON.stringify(newSettings));
      setSettings(newSettings);
    } catch (error) {
      console.error('Error saving notification settings:', error);
      Alert.alert(t('common.error'), 'Failed to save settings');
    }
  };

  const toggleSetting = (key: keyof NotificationSettings) => {
    const newSettings = { ...settings, [key]: !settings[key] };
    saveSettings(newSettings);
  };

  const renderToggleItem = (
    icon: string,
    title: string,
    description: string,
    settingKey: keyof NotificationSettings
  ) => (
    <View style={styles.settingItem}>
      <View style={styles.settingLeft}>
        <FontAwesome5 name={icon} size={20} color="#F97316" />
        <View style={styles.settingTextContainer}>
          <Text style={styles.settingTitle}>{title}</Text>
          <Text style={styles.settingDescription}>{description}</Text>
        </View>
      </View>
      <Switch
        value={settings[settingKey]}
        onValueChange={() => toggleSetting(settingKey)}
        trackColor={{ false: '#D1D5DB', true: '#FED7AA' }}
        thumbColor={settings[settingKey] ? '#F97316' : '#9CA3AF'}
      />
    </View>
  );

  return (
    <View style={[styles.container, { backgroundColor: theme.background }]}>
      {/* Header */}
      <View style={[styles.header, { backgroundColor: theme.headerBackground }]}>
        <TouchableOpacity style={styles.backButton} onPress={() => router.back()}>
          <Ionicons name="arrow-back" size={24} color={theme.headerText} />
        </TouchableOpacity>
        <Text style={[styles.headerTitle, { color: theme.headerText }]}>{t('settings.notifications')}</Text>
        <View style={styles.headerSpacer} />
      </View>

      <ScrollView style={styles.scrollView} contentContainerStyle={styles.scrollContent}>
        {/* Info Banner */}
        <View style={styles.infoBanner}>
          <FontAwesome5 name="info-circle" size={20} color="#F97316" />
          <Text style={styles.infoText}>
            Manage your notification preferences to stay updated on what matters most to you.
          </Text>
        </View>

        {/* Test Notifications Button */}
        <TouchableOpacity
          style={styles.testButton}
          onPress={() => router.push('/NotificationTestScreen')}
        >
          <FontAwesome5 name="flask" size={20} color="#F97316" />
          <Text style={styles.testButtonText}>🧪 Test Notifications</Text>
          <Ionicons name="chevron-forward" size={20} color="#9CA3AF" />
        </TouchableOpacity>

        {/* Workout & Training */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Workout & Training</Text>

          {renderToggleItem(
            'dumbbell',
            'Workout Reminders',
            'Get reminded about scheduled workouts and training sessions',
            'workoutReminders'
          )}

          {renderToggleItem(
            'trophy',
            'Challenge Alerts',
            'Notifications when new challenges are available',
            'challengeAlerts'
          )}

          {renderToggleItem(
            'award',
            'Achievement Unlocked',
            'Get notified when you unlock new badges and achievements',
            'achievementUnlocked'
          )}
        </View>

        {/* Team & Games */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Team & Games</Text>

          {renderToggleItem(
            'basketball-ball',
            'Game Notifications',
            'Updates about upcoming games and match results',
            'gameNotifications'
          )}

          {renderToggleItem(
            'users',
            'Team Updates',
            'Messages and updates from your coach and team',
            'teamUpdates'
          )}
        </View>

        {/* Reports */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Reports</Text>

          {renderToggleItem(
            'chart-line',
            'Weekly Progress Report',
            'Get a weekly summary of your training and progress',
            'weeklyReport'
          )}
        </View>

        {/* Quick Actions */}
        <View style={styles.quickActions}>
          <TouchableOpacity
            style={styles.actionButton}
            onPress={() => {
              const allOn: NotificationSettings = {
                workoutReminders: true,
                gameNotifications: true,
                teamUpdates: true,
                challengeAlerts: true,
                achievementUnlocked: true,
                weeklyReport: true,
              };
              saveSettings(allOn);
            }}
          >
            <FontAwesome5 name="check-circle" size={18} color="#F97316" />
            <Text style={styles.actionButtonText}>Enable All</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={[styles.actionButton, styles.actionButtonSecondary]}
            onPress={() => {
              const allOff: NotificationSettings = {
                workoutReminders: false,
                gameNotifications: false,
                teamUpdates: false,
                challengeAlerts: false,
                achievementUnlocked: false,
                weeklyReport: false,
              };
              saveSettings(allOff);
            }}
          >
            <FontAwesome5 name="times-circle" size={18} color="#6B7280" />
            <Text style={[styles.actionButtonText, styles.actionButtonTextSecondary]}>
              Disable All
            </Text>
          </TouchableOpacity>
        </View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F3F4F6',
  },
  header: {
    backgroundColor: '#F97316',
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
    color: '#FFFFFF',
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
    backgroundColor: '#FFF7ED',
    borderRadius: 12,
    padding: 16,
    flexDirection: 'row',
    gap: 12,
    marginBottom: 20,
    borderWidth: 1,
    borderColor: '#FDBA74',
  },
  infoText: {
    flex: 1,
    fontSize: 14,
    color: '#9A3412',
    lineHeight: 20,
  },
  section: {
    backgroundColor: '#FFFFFF',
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
    fontSize: 16,
    fontWeight: 'bold',
    color: '#1F2937',
    marginBottom: 16,
  },
  settingItem: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#F3F4F6',
  },
  settingLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    flex: 1,
  },
  settingTextContainer: {
    flex: 1,
  },
  settingTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#1F2937',
    marginBottom: 4,
  },
  settingDescription: {
    fontSize: 13,
    color: '#6B7280',
    lineHeight: 18,
  },
  quickActions: {
    flexDirection: 'row',
    gap: 12,
    marginTop: 8,
  },
  actionButton: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#FFF7ED',
    paddingVertical: 14,
    borderRadius: 12,
    gap: 8,
    borderWidth: 2,
    borderColor: '#F97316',
  },
  actionButtonSecondary: {
    backgroundColor: '#FFFFFF',
    borderColor: '#E5E7EB',
  },
  actionButtonText: {
    fontSize: 15,
    fontWeight: '600',
    color: '#F97316',
  },
  actionButtonTextSecondary: {
    color: '#6B7280',
  },
  testButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: '#FFF7ED',
    padding: 16,
    borderRadius: 12,
    marginBottom: 16,
    borderWidth: 2,
    borderColor: '#F97316',
  },
  testButtonText: {
    flex: 1,
    fontSize: 16,
    fontWeight: '600',
    color: '#F97316',
    marginLeft: 10,
  },
});
