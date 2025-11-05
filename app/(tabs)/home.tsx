import { useRouter } from 'expo-router';
import { StyleSheet, Text, TouchableOpacity, View, ActivityIndicator, Image, ScrollView } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { FontAwesome5, Ionicons, MaterialCommunityIcons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { useEffect, useState } from 'react';
import { useFocusEffect } from '@react-navigation/native';
import { useCallback } from 'react';
import { useTranslation } from 'react-i18next';
import { auth, db } from '../../config/firebase';
import { doc, getDoc } from 'firebase/firestore';
import { initializeUserStats } from '../../utils/gamification';
import { getUserChallenges } from '../../utils/challenges';
import { useTheme } from '../../contexts/ThemeContext';
import { CalendarIcon } from '../../components/icons/CalendarIcon';
import { StatisticsIcon } from '../../components/icons/StatisticsIcon';
import { ChallengesIcon } from '../../components/icons/ChallengesIcon';
import { GamesIcon } from '../../components/icons/GamesIcon';

export default function HomeScreen() {
  const router = useRouter();
  const { t } = useTranslation();
  const user = auth.currentUser;
  const { theme } = useTheme();

  const [loading, setLoading] = useState(true);
  const [userName, setUserName] = useState('');
  const [stats, setStats] = useState({
    xp: 0,
    level: 1,
    currentLevelXP: 0,
    currentStreak: 0,
    totalWorkouts: 0,
    totalMinutes: 0,
    gems: 0,
  });
  const [activeChallengesCount, setActiveChallengesCount] = useState(0);

  const dailyTip = "טיפ יומי: התמקד בטכניקה ולא במהירות";

  // Get badge tier based on level
  const getBadgeTier = (level: number) => {
    if (level >= 81) return { name: 'Diamond', color: '#B9F2FF', icon: '💎' };
    if (level >= 61) return { name: 'Emerald', color: '#10B981', icon: '💚' };
    if (level >= 41) return { name: 'Gold', color: '#FFD700', icon: '🏆' };
    if (level >= 21) return { name: 'Silver', color: '#C0C0C0', icon: '🥈' };
    return { name: 'Bronze', color: '#CD7F32', icon: '🥉' };
  };

  const badgeTier = getBadgeTier(stats.level);

  // Helper function to adjust color brightness
  const adjustBrightness = (color: string, percent: number): string => {
    const num = parseInt(color.replace('#', ''), 16);
    const amt = Math.round(2.55 * percent);
    const R = (num >> 16) + amt;
    const G = (num >> 8 & 0x00FF) + amt;
    const B = (num & 0x0000FF) + amt;

    return '#' + (
      0x1000000 +
      (R < 255 ? (R < 1 ? 0 : R) : 255) * 0x10000 +
      (G < 255 ? (G < 1 ? 0 : G) : 255) * 0x100 +
      (B < 255 ? (B < 1 ? 0 : B) : 255)
    ).toString(16).slice(1);
  };

  // Calculate XP progress for current level
  const getXPForLevel = (level: number) => Math.floor(100 * Math.pow(1.5, level - 1));
  const currentLevelTotalXP = getXPForLevel(stats.level);
  const nextLevelXP = getXPForLevel(stats.level + 1);
  const progressPercent = (stats.currentLevelXP / currentLevelTotalXP) * 100;

  // Reload data every time the screen comes into focus
  useFocusEffect(
    useCallback(() => {
      // Load user data on focus
      // Auth check is handled by app/index.tsx, no need to redirect here
      loadUserData();
    }, [])
  );

  const loadUserData = async () => {
    const currentUser = auth.currentUser;
    if (!currentUser) {
      setLoading(false);
      return;
    }

    try {
      // Load profile
      const profileRef = doc(db, 'users', currentUser.uid, 'profile', 'info');
      const profileSnap = await getDoc(profileRef);

      if (profileSnap.exists()) {
        setUserName(profileSnap.data().name || currentUser.email);
      }

      // Load gamification stats
      const statsRef = doc(db, 'users', currentUser.uid, 'gamification', 'stats');
      const statsSnap = await getDoc(statsRef);

      if (statsSnap.exists()) {
        const data = statsSnap.data();

        // Auto-migrate if needed
        if (data.currentLevelXP === undefined) {
          await initializeUserStats(currentUser.uid);
          // Reload stats after migration
          const migratedSnap = await getDoc(statsRef);
          const migratedData = migratedSnap.data()!;
          setStats({
            xp: migratedData.xp || 0,
            level: migratedData.level || 1,
            currentLevelXP: migratedData.currentLevelXP || 0,
            currentStreak: migratedData.currentStreak || 0,
            totalWorkouts: migratedData.totalWorkouts || 0,
            totalMinutes: migratedData.totalMinutes || 0,
            gems: migratedData.gems || 0,
          });
        } else {
          setStats({
            xp: data.xp || 0,
            level: data.level || 1,
            currentLevelXP: data.currentLevelXP || 0,
            currentStreak: data.currentStreak || 0,
            totalWorkouts: data.totalWorkouts || 0,
            totalMinutes: data.totalMinutes || 0,
            gems: data.gems || 0,
          });
        }
      }

      // Load active challenges count
      try {
        const challenges = await getUserChallenges(currentUser.uid);
        const activeCount = challenges.filter(c => !c.completed).length;
        setActiveChallengesCount(activeCount);
      } catch (err) {
        // Silently fail - challenges count is not critical
      }
    } catch (error) {
      console.error('Error loading user data:', error);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <SafeAreaView style={[styles.loadingContainer, { backgroundColor: theme.background }]}>
        <ActivityIndicator size="large" color={theme.primary} />
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: '#F3F4F6' }]} edges={['top']}>
      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.scrollContent}
      >
        {/* Header with User Info */}
        <View style={[styles.header, { backgroundColor: '#F3F4F6' }]}>
        <View style={styles.headerContent}>
          {/* Level Badge - Left */}
          <View style={styles.levelBadge}>
            <FontAwesome5 name="trophy" size={28} color={badgeTier.color} />
            <Text style={styles.levelNumber}>{stats.level}</Text>
          </View>

          {/* Streak Display - Center */}
          <View style={styles.streakContainer}>
            <Ionicons name="flame" size={24} color="#FFA500" />
            <Text style={[styles.streakText, { color: '#FFA500' }]}>1</Text>
          </View>

          {/* Gems Display - Second Third */}
          <View style={styles.gemsContainer}>
            <Image
              source={require('../../assets/images/gem.png')}
              style={styles.gemImage}
            />
            <Text style={[styles.gemsText, { color: '#60A5FA' }]}>1</Text>
          </View>

          <TouchableOpacity
            style={styles.profileButton}
            onPress={() => router.push('/ProfileScreen')}
          >
            <Ionicons name="person-circle" size={40} color={theme.primary} />
          </TouchableOpacity>
        </View>
      </View>

      {/* XP Progress Section */}
      <View style={styles.xpSection}>
        <LinearGradient
          colors={['#FB923C', '#F97316', '#EF4444']}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 0 }}
          style={styles.xpCard}
        >
          <View style={styles.xpLabelRow}>
            <Text style={styles.xpLabel}>Level {stats.level}</Text>
            <Text style={styles.xpLabel}>{stats.currentLevelXP}/{currentLevelTotalXP}</Text>
          </View>
          <View style={styles.xpBarContainer}>
            <View style={[styles.xpBarFill, { width: `${progressPercent}%` }]} />
          </View>
        </LinearGradient>
      </View>

      {/* Daily Tip Card */}
      <View style={styles.tipCard}>
        <Text style={styles.tipText}>{dailyTip}</Text>
        <Image
          source={require('../../assets/images/tip-mascot.png')}
          style={styles.tipMascotImage}
        />
      </View>

      {/* Grid Content - 2x2 Cards */}
      <View style={styles.gridContainer}>
        {/* Row 1 */}
        <View style={styles.gridRow}>
          {/* Card 1 - Training Schedule */}
          <TouchableOpacity style={styles.gridCard} onPress={() => router.push('/WeeklyBoardScreen')}>
            <LinearGradient
              colors={['#FFFFFF', '#F9FAFB']}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 1 }}
              style={styles.gradientCard}
            >
              <CalendarIcon size={44} color="#FB923C" />
              <Text style={[styles.gradientCardTitle, { color: '#1F2937' }]}>לוח{'\n'}אימונים</Text>
            </LinearGradient>
          </TouchableOpacity>

          {/* Card 2 - Statistics */}
          <TouchableOpacity style={styles.gridCard} onPress={() => router.push('/StatisticsScreen')}>
            <LinearGradient
              colors={['#FFFFFF', '#F9FAFB']}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 1 }}
              style={styles.gradientCard}
            >
              <View style={{ marginTop: -100 }}>
                <StatisticsIcon size={300} color="#60A5FA" />
              </View>
              <Text style={[styles.gradientCardTitle, { color: '#1F2937' }]}>סטטיסטיקות</Text>
            </LinearGradient>
          </TouchableOpacity>
        </View>

        {/* Row 2 */}
        <View style={styles.gridRow}>
          {/* Card 3 - Games Schedule */}
          <TouchableOpacity style={styles.gridCard} onPress={() => router.push('/GamesScreen')}>
            <LinearGradient
              colors={['#FFFFFF', '#F9FAFB']}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 1 }}
              style={styles.gradientCard}
            >
              <View style={{ marginTop: -80 }}>
                <GamesIcon size={350} color="#F97316" />
              </View>
              <Text style={[styles.gradientCardTitle, { color: '#1F2937' }]}>משחקים</Text>
            </LinearGradient>
          </TouchableOpacity>

          {/* Card 4 - Challenges */}
          <TouchableOpacity style={styles.gridCard} onPress={() => router.push('/ChallengesScreen')}>
            <LinearGradient
              colors={['#FFFFFF', '#F9FAFB']}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 1 }}
              style={styles.gradientCard}
            >
              <View style={styles.iconWithBadge}>
                <ChallengesIcon size={44} color="#EF4444" />
                {activeChallengesCount > 0 && (
                  <View style={styles.challengeBadge}>
                    <Text style={styles.challengeBadgeText}>{activeChallengesCount}</Text>
                  </View>
                )}
              </View>
              <Text style={[styles.gradientCardTitle, { color: '#1F2937' }]}>אתגרים</Text>
            </LinearGradient>
          </TouchableOpacity>
        </View>
      </View>

        {/* Bottom Button */}
        <View style={styles.bottomButtonContainer}>
          <TouchableOpacity
            onPress={() => router.push('/QuickWorkoutScreen')}
            activeOpacity={0.8}
          >
            <LinearGradient
              colors={['#FB923C', '#F97316', '#EA580C']}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 0 }}
              style={styles.bottomButton}
            >
              <Text style={styles.bottomButtonText}>{t('home.startTraining')}</Text>
            </LinearGradient>
          </TouchableOpacity>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F3F4F6',
  },
  scrollContent: {
    flexGrow: 1,
    paddingBottom: 20,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#F3F4F6',
  },
  header: {
    backgroundColor: '#F3F4F6',
    paddingHorizontal: 16,
    paddingTop: 0,
    paddingBottom: 8,
  },
  headerContent: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 8,
    paddingHorizontal: 4,
  },
  profileButton: {
    width: 40,
    height: 40,
    justifyContent: 'center',
    alignItems: 'center',
  },
  streakContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  streakText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#1F2937',
  },
  gemsContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  gemImage: {
    width: 20,
    height: 20,
    resizeMode: 'contain',
  },
  gemsText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#1F2937',
  },
  levelBadge: {
    position: 'relative',
    justifyContent: 'center',
    alignItems: 'center',
  },
  levelNumber: {
    position: 'absolute',
    top: 2,
    fontSize: 14,
    fontWeight: 'bold',
    color: '#FFFFFF',
    textShadowColor: 'rgba(0, 0, 0, 0.5)',
    textShadowOffset: { width: 0, height: 1 },
    textShadowRadius: 2,
  },
  gridContainer: {
    padding: 16,
    paddingTop: 160,
    gap: 12,
  },
  gridRow: {
    flexDirection: 'row',
    gap: 12,
    height: 110,
  },
  gridCard: {
    flex: 1,
    borderRadius: 20,
    overflow: 'hidden',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.15,
    shadowRadius: 8,
    elevation: 3,
  },
  gradientCard: {
    flex: 1,
    justifyContent: 'space-between',
    padding: 12,
    paddingTop: 14,
    paddingBottom: 14,
  },
  gridCardContent: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
    gap: 16,
  },
  gridCardTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#1F2937',
    textAlign: 'center',
    lineHeight: 22,
  },
  gradientCardTitle: {
    fontSize: 14,
    fontWeight: 'bold',
    color: '#FFFFFF',
    textAlign: 'left',
    lineHeight: 18,
  },
  iconWithBadge: {
    position: 'relative',
  },
  challengeBadge: {
    position: 'absolute',
    top: -8,
    right: -8,
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    minWidth: 24,
    height: 24,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 6,
    borderWidth: 2,
    borderColor: '#EF4444',
  },
  challengeBadgeText: {
    color: '#EF4444',
    fontSize: 12,
    fontWeight: 'bold',
  },
  bottomButtonContainer: {
    padding: 16,
    paddingTop: 6,
  },
  bottomButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 18,
    borderRadius: 25,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.2,
    shadowRadius: 8,
    elevation: 5,
  },
  playIcon: {
    marginRight: 10,
  },
  bottomButtonText: {
    color: '#FFFFFF',
    fontSize: 20,
    fontWeight: 'bold',
  },
  xpSection: {
    paddingHorizontal: 16,
    paddingVertical: 8,
  },
  xpCard: {
    borderRadius: 12,
    padding: 8,
    paddingHorizontal: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 3,
  },
  xpLabelRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 6,
  },
  xpLabel: {
    fontSize: 12,
    fontWeight: 'bold',
    color: '#FFFFFF',
  },
  xpBarContainer: {
    height: 6,
    backgroundColor: 'rgba(0, 0, 0, 0.15)',
    borderRadius: 3,
    overflow: 'hidden',
  },
  xpBarFill: {
    height: '100%',
    backgroundColor: '#FDE68A',
    borderRadius: 3,
  },
  xpPercentText: {
    color: '#FFFFFF',
    fontSize: 14,
    fontWeight: 'bold',
  },
  tipCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
    marginHorizontal: 16,
    marginBottom: 16,
    paddingVertical: 4,
    paddingHorizontal: 8,
    borderRadius: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  tipMascotImage: {
    width: 80,
    height: 80,
    marginLeft: -8,
    resizeMode: 'contain',
  },
  tipText: {
    flex: 1,
    fontSize: 14,
    fontWeight: '600',
    color: '#1F2937',
  },
});
