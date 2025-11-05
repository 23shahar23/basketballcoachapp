import { useRouter } from 'expo-router';
import { signOut, deleteUser } from 'firebase/auth';
import { doc, getDoc, collection, getDocs, deleteDoc } from 'firebase/firestore';
import { useEffect, useState } from 'react';
import { ActivityIndicator, Alert, ScrollView, StyleSheet, Text, TouchableOpacity, View, Linking, Modal } from 'react-native';
import { FontAwesome5, Ionicons } from '@expo/vector-icons';
import { useTranslation } from 'react-i18next';
import { auth, db } from '../config/firebase';
import { getLevelProgress, getXPForNextLevel, getXPForLevel } from '../utils/gamification';
import { getUserBadges, BADGES, getRarityColor, getRarityLabel, Badge } from '../utils/badges';
import { PRIVACY_POLICY_URL } from '../utils/constants';
import { changeLanguage, getCurrentLanguage } from '../config/i18n';
import { useTheme } from '../contexts/ThemeContext';

export default function ProfileScreen() {
  const router = useRouter();
  const user = auth.currentUser;
  const { t, i18n } = useTranslation();
  const { theme } = useTheme();

  const [loading, setLoading] = useState(true);
  const [userName, setUserName] = useState('');
  const [userEmail, setUserEmail] = useState('');
  const [stats, setStats] = useState({
    xp: 0,
    level: 1,
    currentLevelXP: 0,
    currentStreak: 0,
    longestStreak: 0,
    totalWorkouts: 0,
    totalMinutes: 0,
  });
  const [unlockedBadges, setUnlockedBadges] = useState<Badge[]>([]);
  const [showLanguageModal, setShowLanguageModal] = useState(false);
  const [currentLanguage, setCurrentLanguage] = useState(getCurrentLanguage());

  useEffect(() => {
    loadProfileData();
  }, []);

  const loadProfileData = async () => {
    if (!user) {
      setLoading(false);
      return;
    }

    try {
      // Load profile
      const profileRef = doc(db, 'users', user.uid, 'profile', 'info');
      const profileSnap = await getDoc(profileRef);

      if (profileSnap.exists()) {
        setUserName(profileSnap.data().name || '');
      }
      setUserEmail(user.email || '');

      // Load gamification stats
      const statsRef = doc(db, 'users', user.uid, 'gamification', 'stats');
      const statsSnap = await getDoc(statsRef);

      if (statsSnap.exists()) {
        const data = statsSnap.data();
        setStats({
          xp: data.xp || 0,
          level: data.level || 1,
          currentLevelXP: data.currentLevelXP || 0,
          currentStreak: data.currentStreak || 0,
          longestStreak: data.longestStreak || 0,
          totalWorkouts: data.totalWorkouts || 0,
          totalMinutes: data.totalMinutes || 0,
        });
      }

      // Load badges
      const badges = await getUserBadges(user.uid);
      setUnlockedBadges(badges);
    } catch (error) {
      console.error('Error loading profile:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleSignOut = async () => {
    console.log('Sign out button pressed');

    // For web, use window.confirm; for native, use Alert
    const confirmed = typeof window !== 'undefined' && typeof window.confirm === 'function'
      ? window.confirm(t('signOut.message'))
      : await new Promise((resolve) => {
          Alert.alert(
            t('signOut.title'),
            t('signOut.message'),
            [
              { text: t('common.cancel'), style: 'cancel', onPress: () => resolve(false) },
              {
                text: t('settings.signOut'),
                style: 'destructive',
                onPress: () => resolve(true),
              },
            ]
          );
        });

    if (!confirmed) {
      console.log('Sign out cancelled');
      return;
    }

    try {
      console.log('Signing out...');
      await signOut(auth);
      console.log('Sign out successful, navigating to WelcomeScreen');
      router.replace('/WelcomeScreen');
    } catch (error) {
      console.error('Error signing out:', error);
      Alert.alert(t('common.error'), t('signOut.cancelled'));
    }
  };

  const handleDeleteAccount = async () => {
    if (!user) return;

    // First confirmation
    const confirmed = await new Promise((resolve) => {
      Alert.alert(
        t('deleteAccount.title'),
        t('deleteAccount.message'),
        [
          { text: t('common.cancel'), style: 'cancel', onPress: () => resolve(false) },
          {
            text: t('common.continue'),
            style: 'destructive',
            onPress: () => resolve(true),
          },
        ]
      );
    });

    if (!confirmed) return;

    // Second confirmation - final warning
    const finalConfirmed = await new Promise((resolve) => {
      Alert.alert(
        t('deleteAccount.finalWarning'),
        t('deleteAccount.finalMessage'),
        [
          { text: t('deleteAccount.noGoBack'), style: 'cancel', onPress: () => resolve(false) },
          {
            text: t('deleteAccount.yesDeleteForever'),
            style: 'destructive',
            onPress: () => resolve(true),
          },
        ]
      );
    });

    if (!finalConfirmed) return;

    try {
      console.log('Starting account deletion...');

      // Delete user data from Firestore
      const userRef = doc(db, 'users', user.uid);

      // Delete all subcollections
      const subcollections = [
        'profile',
        'gamification',
        'workouts',
        'games',
        'challenges',
        'badges',
        'statistics',
        'attendance',
        'feedback'
      ];

      for (const subcollection of subcollections) {
        try {
          const subcollectionRef = collection(db, 'users', user.uid, subcollection);
          const snapshot = await getDocs(subcollectionRef);

          // Delete all documents in subcollection
          for (const docSnapshot of snapshot.docs) {
            await deleteDoc(docSnapshot.ref);
          }

          console.log(`Deleted ${subcollection} subcollection`);
        } catch (error) {
          console.error(`Error deleting ${subcollection}:`, error);
          // Continue with deletion even if some subcollections fail
        }
      }

      // Delete the main user document
      try {
        await deleteDoc(userRef);
        console.log('Deleted user document');
      } catch (error) {
        console.error('Error deleting user document:', error);
      }

      // Delete Firebase Auth account
      await deleteUser(user);
      console.log('Account deleted successfully');

      // Show success message and navigate to welcome screen
      Alert.alert(
        t('deleteAccount.accountDeleted'),
        t('deleteAccount.deletedSuccessfully'),
        [
          {
            text: t('common.ok'),
            onPress: () => router.replace('/WelcomeScreen'),
          },
        ]
      );
    } catch (error: any) {
      console.error('Error deleting account:', error);

      let errorMessage = t('deleteAccount.errorDeleting');

      if (error.code === 'auth/requires-recent-login') {
        errorMessage = t('deleteAccount.requiresRecentLogin');
      }

      Alert.alert(t('common.error'), errorMessage);
    }
  };

  const handleLanguageChange = async (language: string) => {
    try {
      await changeLanguage(language);
      setCurrentLanguage(language);
      setShowLanguageModal(false);
      Alert.alert(
        t('common.success'),
        t('language.languageChanged')
      );
    } catch (error) {
      console.error('Error changing language:', error);
      Alert.alert(t('common.error'), 'Failed to change language');
    }
  };

  const levelProgress = getLevelProgress(stats.level, stats.currentLevelXP);
  const xpNeeded = getXPForNextLevel(stats.level, stats.currentLevelXP);

  const lockedBadges = BADGES.filter(
    (badge) => !unlockedBadges.some((ub) => ub.id === badge.id) && !badge.isSecret
  );

  if (loading) {
    return (
      <View style={[styles.loadingContainer, { backgroundColor: theme.background }]}>
        <ActivityIndicator size="large" color={theme.primary} />
      </View>
    );
  }

  return (
    <View style={[styles.container, { backgroundColor: theme.background }]}>
      {/* Header */}
      <View style={[styles.header, { backgroundColor: theme.headerBackground }]}>
        <TouchableOpacity style={styles.backButton} onPress={() => router.push('/(tabs)/home')}>
          <Ionicons name="arrow-back" size={24} color={theme.headerText} />
        </TouchableOpacity>
        <Text style={[styles.headerTitle, { color: theme.headerText }]}>{t('profile.title')}</Text>
        <View style={styles.headerSpacer} />
      </View>

      <ScrollView style={styles.scrollView} contentContainerStyle={styles.scrollContent}>
        {/* Profile Card */}
        <View style={styles.profileCard}>
          <View style={styles.avatarContainer}>
            <View style={styles.avatar}>
              <Ionicons name="person" size={40} color="#F97316" />
            </View>
            <View style={styles.levelBadge}>
              <FontAwesome5 name="star" size={12} color="#FFFFFF" />
              <Text style={styles.levelBadgeText}>{stats.level}</Text>
            </View>
          </View>

          <Text style={styles.userName}>{userName || t('profile.player')}</Text>
          <Text style={styles.userEmail}>{userEmail}</Text>

          {/* XP Progress */}
          <View style={styles.xpSection}>
            <View style={styles.xpInfo}>
              <Text style={styles.xpLabel}>Level {stats.level}</Text>
              <Text style={styles.xpValue}>{stats.currentLevelXP} / {getXPForLevel(stats.level)} XP</Text>
            </View>
            <View style={styles.progressBar}>
              <View style={[styles.progressFill, { width: `${levelProgress}%` }]} />
            </View>
          </View>
        </View>

        {/* Stats Grid */}
        <View style={styles.statsGrid}>
          <View style={styles.statCard}>
            <FontAwesome5 name="fire" size={24} color="#F97316" />
            <Text style={styles.statValue}>{stats.currentStreak}</Text>
            <Text style={styles.statLabel}>{t('profile.currentStreak')}</Text>
          </View>
          <View style={styles.statCard}>
            <FontAwesome5 name="trophy" size={24} color="#F97316" />
            <Text style={styles.statValue}>{stats.longestStreak}</Text>
            <Text style={styles.statLabel}>{t('profile.longestStreak')}</Text>
          </View>
          <View style={styles.statCard}>
            <FontAwesome5 name="dumbbell" size={24} color="#F97316" />
            <Text style={styles.statValue}>{stats.totalWorkouts}</Text>
            <Text style={styles.statLabel}>{t('profile.totalWorkouts')}</Text>
          </View>
          <View style={styles.statCard}>
            <FontAwesome5 name="clock" size={24} color="#F97316" />
            <Text style={styles.statValue}>{stats.totalMinutes}</Text>
            <Text style={styles.statLabel}>{t('profile.trainingMinutes')}</Text>
          </View>
        </View>

        {/* Badges Section */}
        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <FontAwesome5 name="award" size={20} color="#F97316" />
            <Text style={styles.sectionTitle}>{t('profile.badges')} ({unlockedBadges.length}/{BADGES.length - 1})</Text>
          </View>

          {/* Unlocked Badges */}
          {unlockedBadges.length > 0 && (
            <>
              <Text style={styles.subsectionTitle}>{t('profile.unlockedBadges')}</Text>
              <View style={styles.badgesGrid}>
                {unlockedBadges.map((badge) => (
                  <View key={badge.id} style={styles.badgeCard}>
                    <View style={[styles.badgeIconContainer, { borderColor: getRarityColor(badge.rarity) }]}>
                      <Text style={styles.badgeEmoji}>{badge.emoji}</Text>
                    </View>
                    <Text style={styles.badgeName} numberOfLines={1}>
                      {currentLanguage === 'he' ? badge.nameHe : badge.name}
                    </Text>
                    <Text style={[styles.badgeRarity, { color: getRarityColor(badge.rarity) }]}>
                      {getRarityLabel(badge.rarity, currentLanguage)}
                    </Text>
                  </View>
                ))}
              </View>
            </>
          )}

          {/* Locked Badges */}
          {lockedBadges.length > 0 && (
            <>
              <Text style={styles.subsectionTitle}>{t('profile.lockedBadges')}</Text>
              <View style={styles.badgesGrid}>
                {lockedBadges.map((badge) => (
                  <View key={badge.id} style={styles.badgeCard}>
                    <View style={[styles.badgeIconContainer, styles.lockedBadge]}>
                      <FontAwesome5 name="lock" size={20} color="#9CA3AF" />
                    </View>
                    <Text style={[styles.badgeName, styles.lockedText]} numberOfLines={1}>
                      {currentLanguage === 'he' ? badge.nameHe : badge.name}
                    </Text>
                    <Text style={[styles.badgeDescription, styles.lockedText]} numberOfLines={2}>
                      {currentLanguage === 'he' ? badge.descriptionHe : badge.description}
                    </Text>
                  </View>
                ))}
              </View>
            </>
          )}
        </View>

        {/* Settings Section */}
        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <FontAwesome5 name="cog" size={20} color="#F97316" />
            <Text style={styles.sectionTitle}>{t('settings.title')}</Text>
          </View>

          <TouchableOpacity
            style={styles.settingItem}
            onPress={() => router.push('/NotificationsSettingsScreen')}
          >
            <View style={styles.settingLeft}>
              <FontAwesome5 name="bell" size={18} color="#6B7280" />
              <Text style={styles.settingText}>{t('settings.notifications')}</Text>
            </View>
            <Ionicons name="chevron-forward" size={20} color="#9CA3AF" />
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.settingItem}
            onPress={() => router.push('/ThemeSettingsScreen')}
          >
            <View style={styles.settingLeft}>
              <FontAwesome5 name="palette" size={18} color="#6B7280" />
              <Text style={styles.settingText}>{t('settings.theme')}</Text>
            </View>
            <Ionicons name="chevron-forward" size={20} color="#9CA3AF" />
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.settingItem}
            onPress={() => setShowLanguageModal(true)}
          >
            <View style={styles.settingLeft}>
              <FontAwesome5 name="language" size={18} color="#6B7280" />
              <Text style={styles.settingText}>{t('settings.language')}</Text>
            </View>
            <View style={styles.settingRight}>
              <Text style={styles.settingValue}>
                {currentLanguage === 'he' ? 'עברית' : 'English'}
              </Text>
              <Ionicons name="chevron-forward" size={20} color="#9CA3AF" />
            </View>
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.settingItem}
            onPress={() => router.push('/PrivacySettingsScreen')}
          >
            <View style={styles.settingLeft}>
              <FontAwesome5 name="shield-alt" size={18} color="#6B7280" />
              <Text style={styles.settingText}>{t('settings.privacy')}</Text>
            </View>
            <Ionicons name="chevron-forward" size={20} color="#9CA3AF" />
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.settingItem}
            onPress={() => Linking.openURL(PRIVACY_POLICY_URL)}
          >
            <View style={styles.settingLeft}>
              <FontAwesome5 name="file-alt" size={18} color="#6B7280" />
              <Text style={styles.settingText}>{t('settings.privacyPolicy')}</Text>
            </View>
            <Ionicons name="chevron-forward" size={20} color="#9CA3AF" />
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.settingItem}
            onPress={() => router.push('/AboutScreen')}
          >
            <View style={styles.settingLeft}>
              <FontAwesome5 name="info-circle" size={18} color="#6B7280" />
              <Text style={styles.settingText}>{t('settings.about')}</Text>
            </View>
            <Ionicons name="chevron-forward" size={20} color="#9CA3AF" />
          </TouchableOpacity>
        </View>

        {/* Sign Out Button */}
        <TouchableOpacity style={styles.signOutButton} onPress={handleSignOut}>
          <FontAwesome5 name="sign-out-alt" size={16} color="#EF4444" />
          <Text style={styles.signOutText}>{t('settings.signOut')}</Text>
        </TouchableOpacity>

        {/* Delete Account Button */}
        <TouchableOpacity style={styles.deleteAccountButton} onPress={handleDeleteAccount}>
          <FontAwesome5 name="trash-alt" size={16} color="#DC2626" />
          <Text style={styles.deleteAccountText}>{t('settings.deleteAccount')}</Text>
        </TouchableOpacity>

        <Text style={styles.versionText}>{t('settings.version')} 1.0.0</Text>
      </ScrollView>

      {/* Language Selection Modal */}
      <Modal
        visible={showLanguageModal}
        transparent={true}
        animationType="slide"
        onRequestClose={() => setShowLanguageModal(false)}
      >
        <TouchableOpacity
          style={styles.modalOverlay}
          activeOpacity={1}
          onPress={() => setShowLanguageModal(false)}
        >
          <View style={styles.modalContent} onStartShouldSetResponder={() => true}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>{t('language.selectLanguage')}</Text>
              <TouchableOpacity onPress={() => setShowLanguageModal(false)}>
                <Ionicons name="close" size={28} color="#6B7280" />
              </TouchableOpacity>
            </View>

            <TouchableOpacity
              style={[
                styles.languageOption,
                currentLanguage === 'he' && styles.languageOptionSelected,
              ]}
              onPress={() => handleLanguageChange('he')}
            >
              <View style={styles.languageInfo}>
                <Text style={styles.languageFlag}>🇮🇱</Text>
                <Text style={[
                  styles.languageName,
                  currentLanguage === 'he' && styles.languageNameSelected,
                ]}>
                  {t('language.hebrew')}
                </Text>
              </View>
              {currentLanguage === 'he' && (
                <FontAwesome5 name="check-circle" size={24} color="#F97316" />
              )}
            </TouchableOpacity>

            <TouchableOpacity
              style={[
                styles.languageOption,
                currentLanguage === 'en' && styles.languageOptionSelected,
              ]}
              onPress={() => handleLanguageChange('en')}
            >
              <View style={styles.languageInfo}>
                <Text style={styles.languageFlag}>🇺🇸</Text>
                <Text style={[
                  styles.languageName,
                  currentLanguage === 'en' && styles.languageNameSelected,
                ]}>
                  {t('language.english')}
                </Text>
              </View>
              {currentLanguage === 'en' && (
                <FontAwesome5 name="check-circle" size={24} color="#F97316" />
              )}
            </TouchableOpacity>
          </View>
        </TouchableOpacity>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F3F4F6',
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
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
  profileCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    padding: 20,
    alignItems: 'center',
    marginBottom: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  avatarContainer: {
    position: 'relative',
    marginBottom: 16,
  },
  avatar: {
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: '#FFF7ED',
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 3,
    borderColor: '#F97316',
  },
  levelBadge: {
    position: 'absolute',
    bottom: 0,
    right: -5,
    backgroundColor: '#F97316',
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 12,
    gap: 4,
  },
  levelBadgeText: {
    color: '#FFFFFF',
    fontSize: 12,
    fontWeight: 'bold',
  },
  userName: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#1F2937',
    marginBottom: 4,
  },
  userEmail: {
    fontSize: 14,
    color: '#6B7280',
    marginBottom: 20,
  },
  xpSection: {
    width: '100%',
  },
  xpInfo: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 8,
  },
  xpLabel: {
    fontSize: 14,
    fontWeight: '600',
    color: '#1F2937',
  },
  xpValue: {
    fontSize: 12,
    fontWeight: '600',
    color: '#6B7280',
  },
  progressBar: {
    height: 8,
    backgroundColor: '#E5E7EB',
    borderRadius: 4,
    overflow: 'hidden',
  },
  progressFill: {
    height: '100%',
    backgroundColor: '#F97316',
  },
  statsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 12,
    marginBottom: 16,
  },
  statCard: {
    flex: 1,
    minWidth: '45%',
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    padding: 16,
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  statValue: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#1F2937',
    marginTop: 8,
    marginBottom: 4,
  },
  statLabel: {
    fontSize: 12,
    color: '#6B7280',
    textAlign: 'center',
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
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginBottom: 16,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#1F2937',
  },
  subsectionTitle: {
    fontSize: 14,
    fontWeight: '600',
    color: '#6B7280',
    marginBottom: 12,
    marginTop: 8,
  },
  badgesGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 12,
    marginBottom: 16,
  },
  badgeCard: {
    width: '30%',
    alignItems: 'center',
  },
  badgeIconContainer: {
    width: 60,
    height: 60,
    borderRadius: 30,
    backgroundColor: '#F3F4F6',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 8,
    borderWidth: 3,
  },
  lockedBadge: {
    borderColor: '#E5E7EB',
  },
  badgeEmoji: {
    fontSize: 28,
  },
  badgeName: {
    fontSize: 12,
    fontWeight: '600',
    color: '#1F2937',
    textAlign: 'center',
    marginBottom: 2,
  },
  badgeRarity: {
    fontSize: 10,
    fontWeight: '600',
  },
  badgeDescription: {
    fontSize: 10,
    color: '#6B7280',
    textAlign: 'center',
  },
  lockedText: {
    color: '#9CA3AF',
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
  },
  settingText: {
    fontSize: 16,
    color: '#1F2937',
  },
  settingRight: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  settingValue: {
    fontSize: 14,
    color: '#6B7280',
    fontWeight: '500',
  },
  signOutButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#FFFFFF',
    paddingVertical: 14,
    borderRadius: 12,
    gap: 8,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: '#FEE2E2',
  },
  signOutText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#EF4444',
  },
  deleteAccountButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#FEF2F2',
    paddingVertical: 14,
    borderRadius: 12,
    gap: 8,
    marginBottom: 16,
    borderWidth: 2,
    borderColor: '#DC2626',
  },
  deleteAccountText: {
    fontSize: 15,
    fontWeight: '700',
    color: '#DC2626',
  },
  versionText: {
    fontSize: 12,
    color: '#9CA3AF',
    textAlign: 'center',
    marginBottom: 20,
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'flex-end',
  },
  modalContent: {
    backgroundColor: '#FFFFFF',
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    padding: 24,
    paddingBottom: 40,
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 24,
  },
  modalTitle: {
    fontSize: 22,
    fontWeight: 'bold',
    color: '#1F2937',
  },
  languageOption: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 16,
    paddingHorizontal: 16,
    borderRadius: 12,
    backgroundColor: '#F9FAFB',
    marginBottom: 12,
    borderWidth: 2,
    borderColor: 'transparent',
  },
  languageOptionSelected: {
    backgroundColor: '#FFF7ED',
    borderColor: '#F97316',
  },
  languageInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  languageFlag: {
    fontSize: 32,
  },
  languageName: {
    fontSize: 18,
    fontWeight: '600',
    color: '#1F2937',
  },
  languageNameSelected: {
    color: '#F97316',
  },
});
