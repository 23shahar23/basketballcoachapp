import { useRouter } from 'expo-router';
import { useState, useEffect } from 'react';
import { ScrollView, StyleSheet, Text, TouchableOpacity, View, Switch, Alert, ActivityIndicator } from 'react-native';
import { FontAwesome5, Ionicons } from '@expo/vector-icons';
import { useTranslation } from 'react-i18next';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { auth, db } from '../config/firebase';
import { doc, getDoc, collection, getDocs } from 'firebase/firestore';
import * as FileSystem from 'expo-file-system';
import * as Sharing from 'expo-sharing';
import { useTheme } from '../contexts/ThemeContext';

interface PrivacySettings {
  profileVisible: boolean;
  statsVisible: boolean;
  showInLeaderboard: boolean;
  allowMessages: boolean;
}

const DEFAULT_PRIVACY: PrivacySettings = {
  profileVisible: true,
  statsVisible: true,
  showInLeaderboard: true,
  allowMessages: true,
};

export default function PrivacySettingsScreen() {
  const router = useRouter();
  const { t } = useTranslation();
  const { theme } = useTheme();
  const user = auth.currentUser;
  const [settings, setSettings] = useState<PrivacySettings>(DEFAULT_PRIVACY);
  const [loading, setLoading] = useState(true);
  const [exporting, setExporting] = useState(false);

  useEffect(() => {
    loadPrivacySettings();
  }, []);

  const loadPrivacySettings = async () => {
    try {
      const saved = await AsyncStorage.getItem('privacySettings');
      if (saved) {
        setSettings(JSON.parse(saved));
      }
    } catch (error) {
      console.error('Error loading privacy settings:', error);
    } finally {
      setLoading(false);
    }
  };

  const saveSettings = async (newSettings: PrivacySettings) => {
    try {
      await AsyncStorage.setItem('privacySettings', JSON.stringify(newSettings));
      setSettings(newSettings);
    } catch (error) {
      console.error('Error saving privacy settings:', error);
      Alert.alert(t('common.error'), 'Failed to save settings');
    }
  };

  const toggleSetting = (key: keyof PrivacySettings) => {
    const newSettings = { ...settings, [key]: !settings[key] };
    saveSettings(newSettings);
  };

  const exportUserData = async () => {
    if (!user) {
      Alert.alert('Error', 'You must be logged in to export data');
      return;
    }

    setExporting(true);

    try {
      // Collect all user data
      const userData: any = {
        userId: user.uid,
        email: user.email,
        exportDate: new Date().toISOString(),
        data: {},
      };

      // Get profile data
      const profileRef = doc(db, 'users', user.uid, 'profile', 'info');
      const profileSnap = await getDoc(profileRef);
      if (profileSnap.exists()) {
        userData.data.profile = profileSnap.data();
      }

      // Get gamification stats
      const statsRef = doc(db, 'users', user.uid, 'gamification', 'stats');
      const statsSnap = await getDoc(statsRef);
      if (statsSnap.exists()) {
        userData.data.gamification = statsSnap.data();
      }

      // Get workouts
      const workoutsRef = collection(db, 'users', user.uid, 'workouts');
      const workoutsSnap = await getDocs(workoutsRef);
      userData.data.workouts = workoutsSnap.docs.map(doc => ({
        id: doc.id,
        ...doc.data(),
      }));

      // Get games
      const gamesRef = collection(db, 'users', user.uid, 'games');
      const gamesSnap = await getDocs(gamesRef);
      userData.data.games = gamesSnap.docs.map(doc => ({
        id: doc.id,
        ...doc.data(),
      }));

      // Get badges
      const badgesRef = collection(db, 'users', user.uid, 'badges');
      const badgesSnap = await getDocs(badgesRef);
      userData.data.badges = badgesSnap.docs.map(doc => ({
        id: doc.id,
        ...doc.data(),
      }));

      // Create JSON file
      const jsonContent = JSON.stringify(userData, null, 2);
      const fileName = `basketball_coach_data_${Date.now()}.json`;
      const fileUri = `${FileSystem.documentDirectory}${fileName}`;

      await FileSystem.writeAsStringAsync(fileUri, jsonContent);

      // Share the file
      const canShare = await Sharing.isAvailableAsync();
      if (canShare) {
        await Sharing.shareAsync(fileUri, {
          mimeType: 'application/json',
          dialogTitle: 'Export Your Data',
        });
      } else {
        Alert.alert(
          'Export Complete',
          `Your data has been exported to: ${fileUri}`,
          [{ text: 'OK' }]
        );
      }

      Alert.alert(
        'Success',
        'Your data has been exported successfully!',
        [{ text: 'OK' }]
      );
    } catch (error) {
      console.error('Error exporting data:', error);
      Alert.alert('Error', 'Failed to export data. Please try again.');
    } finally {
      setExporting(false);
    }
  };

  const renderToggleItem = (
    icon: string,
    title: string,
    description: string,
    settingKey: keyof PrivacySettings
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
        <Text style={[styles.headerTitle, { color: theme.headerText }]}>{t('settings.privacy')}</Text>
        <View style={styles.headerSpacer} />
      </View>

      <ScrollView style={styles.scrollView} contentContainerStyle={styles.scrollContent}>
        {/* Info Banner */}
        <View style={styles.infoBanner}>
          <FontAwesome5 name="shield-alt" size={20} color="#F97316" />
          <Text style={styles.infoText}>
            Control who can see your information and how your data is shared.
          </Text>
        </View>

        {/* Visibility Settings */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Visibility</Text>

          {renderToggleItem(
            'user',
            'Public Profile',
            'Allow other players to view your profile',
            'profileVisible'
          )}

          {renderToggleItem(
            'chart-bar',
            'Show Statistics',
            'Display your stats to teammates and coaches',
            'statsVisible'
          )}

          {renderToggleItem(
            'trophy',
            'Leaderboard Visibility',
            'Include your name in team leaderboards',
            'showInLeaderboard'
          )}

          {renderToggleItem(
            'comments',
            'Allow Messages',
            'Let teammates and coaches message you',
            'allowMessages'
          )}
        </View>

        {/* Data Management */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Data Management</Text>

          <TouchableOpacity
            style={styles.dataButton}
            onPress={exportUserData}
            disabled={exporting}
          >
            <View style={styles.dataButtonLeft}>
              <FontAwesome5 name="download" size={20} color="#F97316" />
              <View>
                <Text style={styles.dataButtonTitle}>Export My Data</Text>
                <Text style={styles.dataButtonDescription}>
                  Download all your data in JSON format
                </Text>
              </View>
            </View>
            {exporting ? (
              <ActivityIndicator size="small" color="#F97316" />
            ) : (
              <Ionicons name="chevron-forward" size={20} color="#9CA3AF" />
            )}
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.dataButton}
            onPress={() => {
              Alert.alert(
                'Data Deletion',
                'To permanently delete your account and all data, use the "Delete Account" button in your profile settings.',
                [{ text: 'OK' }]
              );
            }}
          >
            <View style={styles.dataButtonLeft}>
              <FontAwesome5 name="trash-alt" size={20} color="#EF4444" />
              <View>
                <Text style={[styles.dataButtonTitle, { color: '#EF4444' }]}>
                  Delete My Data
                </Text>
                <Text style={styles.dataButtonDescription}>
                  Permanently remove your account and data
                </Text>
              </View>
            </View>
            <Ionicons name="chevron-forward" size={20} color="#9CA3AF" />
          </TouchableOpacity>
        </View>

        {/* Privacy Info */}
        <View style={styles.section}>
          <View style={styles.privacyInfoHeader}>
            <FontAwesome5 name="info-circle" size={18} color="#6B7280" />
            <Text style={styles.privacyInfoTitle}>Your Privacy Matters</Text>
          </View>
          <Text style={styles.privacyInfoText}>
            • We never sell your personal data{'\n'}
            • Your workout and game data is only shared with your coach and team{'\n'}
            • You can export or delete your data at any time{'\n'}
            • All data is encrypted and stored securely
          </Text>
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
  dataButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#F3F4F6',
  },
  dataButtonLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    flex: 1,
  },
  dataButtonTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#1F2937',
    marginBottom: 4,
  },
  dataButtonDescription: {
    fontSize: 13,
    color: '#6B7280',
  },
  privacyInfoHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginBottom: 12,
  },
  privacyInfoTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#1F2937',
  },
  privacyInfoText: {
    fontSize: 14,
    color: '#6B7280',
    lineHeight: 22,
  },
});
