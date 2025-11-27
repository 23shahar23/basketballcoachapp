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
import { LevelIcon } from '../../components/icons/LevelIcon';
import { StreakIcon } from '../../components/icons/StreakIcon';
import { DiamondIcon } from '../../components/icons/DiamondIcon';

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
            <LevelIcon size={42} />
            <Text style={styles.levelNumber}>{stats.level}</Text>
          </View>

          {/* Streak Display - Center */}
          <View style={styles.streakContainer}>
            <StreakIcon size={32} />
            <Text style={[styles.streakText, { color: '#FFA500' }]}>{stats.currentStreak}</Text>
          </View>

          {/* Gems Display - Second Third */}
          <View style={styles.gemsContainer}>
            <DiamondIcon size={28} />
            <Text style={[styles.gemsText, { color: '#60A5FA' }]}>{stats.gems}</Text>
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
        <View style={styles.xpCard}>
          <View style={styles.xpLabelRow}>
            <Text style={styles.xpLabelLeft}>Level {stats.level}</Text>
            <Text style={styles.xpLabelRight}>{currentLevelTotalXP - stats.currentLevelXP} XP to Level {stats.level + 1}</Text>
          </View>
          <View style={styles.xpBarContainer}>
            {/* Glow layer */}
            <View style={[styles.xpBarGlow, { width: `${progressPercent}%` }]} />
            {/* Fill layer */}
            <View style={[styles.xpBarFillClip, { width: `${progressPercent}%` }]}>
              <LinearGradient
                colors={['#FB923C', '#FB923C', '#F97316', '#EA580C']}
                locations={[0, 0.5, 0.75, 1]}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 0 }}
                style={styles.xpBarGradient}
              />
            </View>
            <View style={styles.xpTextContainer}>
              <Text style={styles.xpPercentText}>{stats.currentLevelXP}/{currentLevelTotalXP}</Text>
            </View>
          </View>
        </View>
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
          <TouchableOpacity style={[styles.gridCard, { shadowColor: '#3EB5B5' }]} onPress={() => router.push('/WeeklyBoardScreen')}>
            <LinearGradient
              colors={['#7DD8D8', '#3EB5B5', '#2A9D9D']}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 1 }}
              style={styles.gradientCard}
            >
              <View style={styles.cardIconContainer}>
                <FontAwesome5 name="calendar-alt" size={45} color="#FFFFFF" />
              </View>
              <View style={styles.cardTextContainer}>
                <Text style={styles.cardTitleHebrew}>לוח אימונים</Text>
              </View>
            </LinearGradient>
          </TouchableOpacity>

          {/* Card 2 - Statistics */}
          <TouchableOpacity style={[styles.gridCard, { shadowColor: '#7B8EF7' }]} onPress={() => router.push('/StatisticsScreen')}>
            <LinearGradient
              colors={['#8B9DF7', '#7B8EF7', '#A87BE8']}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 1 }}
              style={styles.gradientCard}
            >
              <View style={styles.cardIconContainer}>
                <FontAwesome5 name="chart-line" size={45} color="#FFFFFF" />
              </View>
              <View style={styles.cardTextContainer}>
                <Text style={styles.cardTitleHebrew}>סטטיסטיקות</Text>
              </View>
            </LinearGradient>
          </TouchableOpacity>
        </View>

        {/* Row 2 */}
        <View style={styles.gridRow}>
          {/* Card 3 - Games */}
          <TouchableOpacity style={[styles.gridCard, { shadowColor: '#FFA726' }]} onPress={() => router.push('/GamesScreen')}>
            <LinearGradient
              colors={['#FFB74D', '#FFA726', '#F57C00']}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 1 }}
              style={styles.gradientCard}
            >
              <View style={styles.cardIconContainer}>
                <FontAwesome5 name="basketball-ball" size={45} color="#FFFFFF" />
              </View>
              <View style={styles.cardTextContainer}>
                <Text style={styles.cardTitleHebrew}>משחקים</Text>
              </View>
            </LinearGradient>
          </TouchableOpacity>

          {/* Card 4 - Challenges */}
          <TouchableOpacity style={[styles.gridCard, { shadowColor: '#FF6B6B' }]} onPress={() => router.push('/ChallengesScreen')}>
            <LinearGradient
              colors={['#FF7B7B', '#FF6B6B', '#E85555']}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 1 }}
              style={styles.gradientCard}
            >
              <View style={styles.cardIconContainer}>
                <View style={styles.iconWithBadge}>
                  <FontAwesome5 name="trophy" size={45} color="#FFFFFF" />
                  {activeChallengesCount > 0 && (
                    <View style={styles.challengeBadge}>
                      <Text style={styles.challengeBadgeText}>{activeChallengesCount}</Text>
                    </View>
                  )}
                </View>
              </View>
              <View style={styles.cardTextContainer}>
                <Text style={styles.cardTitleHebrew}>אתגרים</Text>
              </View>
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
  streakBadge: {
    position: 'relative',
    justifyContent: 'center',
    alignItems: 'center',
    marginTop: 6,
  },
  streakNumber: {
    position: 'absolute',
    top: 0,
    right: 2,
    fontSize: 13,
    fontWeight: 'bold',
    color: '#FFFFFF',
    textShadowColor: 'rgba(0, 0, 0, 0.5)',
    textShadowOffset: { width: 0, height: 0 },
    textShadowRadius: 1,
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
    marginTop: 6,
  },
  levelNumber: {
    position: 'absolute',
    top: 0,
    right: 2,
    fontSize: 13,
    fontWeight: 'bold',
    color: '#FFFFFF',
    textShadowColor: 'rgba(0, 0, 0, 0.5)',
    textShadowOffset: { width: 0, height: 0 },
    textShadowRadius: 1,
  },
  gridContainer: {
    padding: 20,
    paddingTop: 120,
    gap: 20,
  },
  gridRow: {
    flexDirection: 'row',
    gap: 20,
    height: 130,
  },
  gridCard: {
    flex: 1,
    borderRadius: 20,
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.6,
    shadowRadius: 20,
    elevation: 15,
  },
  gradientCard: {
    flex: 1,
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 16,
    paddingTop: 24,
    paddingBottom: 16,
    borderRadius: 20,
    overflow: 'hidden',
  },
  cardIconContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  cardTextContainer: {
    alignItems: 'center',
  },
  cardTitleEnglish: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#FFFFFF',
    textAlign: 'center',
    lineHeight: 20,
  },
  cardTitleHebrew: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#FFFFFF',
    textAlign: 'center',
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
    top: -5,
    right: -10,
    backgroundColor: '#FFA726',
    borderRadius: 10,
    minWidth: 20,
    height: 20,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 5,
  },
  challengeBadgeText: {
    color: '#FFFFFF',
    fontSize: 11,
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
    shadowColor: '#F97316',
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.6,
    shadowRadius: 15,
    elevation: 10,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.3)',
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
    backgroundColor: 'transparent',
  },
  xpLabelRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 8,
  },
  xpLabelLeft: {
    fontSize: 13,
    fontWeight: '600',
    color: '#6B7280',
  },
  xpLabelRight: {
    fontSize: 13,
    fontWeight: '600',
    color: '#6B7280',
  },
  xpBarContainer: {
    height: 36,
    backgroundColor: '#D1D5DB',
    borderRadius: 18,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.15,
    shadowRadius: 4,
    elevation: 3,
    position: 'relative',
  },
  xpBarGlow: {
    position: 'absolute',
    top: -2,
    left: 0,
    height: 40,
    borderRadius: 20,
    backgroundColor: 'rgba(249, 115, 22, 0.1)',
  },
  xpBarFillClip: {
    height: '100%',
    borderRadius: 18,
    overflow: 'hidden',
  },
  xpBarGradient: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    width: 1000,
    height: '100%',
  },
  xpTextContainer: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    justifyContent: 'center',
    alignItems: 'center',
  },
  xpPercentText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: 'bold',
    textShadowColor: 'rgba(0, 0, 0, 0.3)',
    textShadowOffset: { width: 0, height: 1 },
    textShadowRadius: 2,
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
