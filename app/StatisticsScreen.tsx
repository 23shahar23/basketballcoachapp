import { useRouter } from 'expo-router';
import { useState, useEffect, useCallback } from 'react';
import { useFocusEffect } from '@react-navigation/native';
import { View, Text, StyleSheet, TouchableOpacity, ScrollView, ActivityIndicator } from 'react-native';
import { FontAwesome5, Ionicons } from '@expo/vector-icons';
import { useTranslation } from 'react-i18next';
import { auth, db } from '../config/firebase';
import { doc, getDoc, collection, getDocs, query, orderBy, limit, where } from 'firebase/firestore';
import { getLevelProgress, getXPForLevel } from '../utils/gamification';
import { useTheme } from '../contexts/ThemeContext';

interface WorkoutData {
  workoutId: string;
  category: string;
  completedAt: any;
  duration: number;
  xpEarned: number;
  difficulty: string;
}

interface StatsData {
  xp: number;
  level: number;
  currentLevelXP: number;
  currentStreak: number;
  longestStreak: number;
  totalWorkouts: number;
  totalMinutes: number;
  lastWorkoutDate: string | null;
}

export default function StatisticsScreen() {
  const router = useRouter();
  const { theme } = useTheme();
  const { t, i18n } = useTranslation();
  const user = auth.currentUser;

  const [loading, setLoading] = useState(true);
  const [stats, setStats] = useState<StatsData>({
    xp: 0,
    level: 1,
    currentLevelXP: 0,
    currentStreak: 0,
    longestStreak: 0,
    totalWorkouts: 0,
    totalMinutes: 0,
    lastWorkoutDate: null,
  });
  const [recentWorkouts, setRecentWorkouts] = useState<WorkoutData[]>([]);
  const [categoryStats, setCategoryStats] = useState<{ [key: string]: number }>({});
  const [weeklyActivity, setWeeklyActivity] = useState<number[]>([0, 0, 0, 0, 0, 0, 0]);

  // Reload data every time the screen comes into focus
  useFocusEffect(
    useCallback(() => {
      loadStatistics();
    }, [])
  );

  const loadStatistics = async () => {
    if (!user) return;

    try {
      // Load gamification stats
      const statsRef = doc(db, 'users', user.uid, 'gamification', 'stats');
      const statsSnap = await getDoc(statsRef);

      if (statsSnap.exists()) {
        const data = statsSnap.data() as StatsData;
        setStats({
          xp: data.xp || 0,
          level: data.level || 1,
          currentLevelXP: data.currentLevelXP || 0,
          currentStreak: data.currentStreak || 0,
          longestStreak: data.longestStreak || 0,
          totalWorkouts: data.totalWorkouts || 0,
          totalMinutes: data.totalMinutes || 0,
          lastWorkoutDate: data.lastWorkoutDate || null,
        });
      }

      // Load recent workouts
      const workoutsRef = collection(db, 'users', user.uid, 'workouts');
      const workoutsQuery = query(workoutsRef, orderBy('completedAt', 'desc'), limit(20));
      const workoutsSnap = await getDocs(workoutsQuery);

      const workouts: WorkoutData[] = [];
      const categories: { [key: string]: number } = {};

      workoutsSnap.forEach((doc) => {
        const data = doc.data() as WorkoutData;
        workouts.push(data);

        // Count by category
        categories[data.category] = (categories[data.category] || 0) + 1;
      });

      setRecentWorkouts(workouts);
      setCategoryStats(categories);

      // Calculate weekly activity (last 7 days)
      const today = new Date();
      const weekActivity = [0, 0, 0, 0, 0, 0, 0];

      workouts.forEach((workout) => {
        const workoutDate = workout.completedAt.toDate();
        const daysDiff = Math.floor((today.getTime() - workoutDate.getTime()) / (1000 * 60 * 60 * 24));

        if (daysDiff >= 0 && daysDiff < 7) {
          weekActivity[6 - daysDiff]++;
        }
      });

      setWeeklyActivity(weekActivity);
    } catch (error) {
      console.error('Error loading statistics:', error);
    } finally {
      setLoading(false);
    }
  };

  const getCategoryIcon = (category: string): string => {
    const icons: { [key: string]: string } = {
      shooting: 'basketball-ball',
      dribbling: 'dribble',
      defense: 'shield-alt',
      fitness: 'running',
      passing: 'hands-helping',
    };
    return icons[category] || 'basketball-ball';
  };

  const getCategoryColor = (category: string): string => {
    const colors: { [key: string]: string } = {
      shooting: '#F97316',
      dribbling: '#3B82F6',
      defense: '#EF4444',
      fitness: '#10B981',
      passing: '#8B5CF6',
    };
    return colors[category] || '#9CA3AF';
  };

  const getCategoryName = (category: string): string => {
    return t(`statistics.${category}`) || category;
  };

  const getDayName = (index: number): string => {
    const today = new Date();
    const date = new Date(today);
    date.setDate(date.getDate() - (6 - index));
    const dayOfWeek = date.getDay();
    const dayKeys = ['daySun', 'dayMon', 'dayTue', 'dayWed', 'dayThu', 'dayFri', 'daySat'];
    return t(`statistics.${dayKeys[dayOfWeek]}`);
  };

  const levelProgress = getLevelProgress(stats.level, stats.currentLevelXP);
  const totalCategories = Object.keys(categoryStats).length || 1;
  const avgWorkoutsPerWeek = stats.totalWorkouts > 0 ? (stats.totalWorkouts / Math.max(1, Math.ceil(stats.totalWorkouts / 7))).toFixed(1) : '0';

  if (loading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color={theme.primary} />
      </View>
    );
  }

  return (
    <View style={[styles.container, { backgroundColor: theme.background }]}>
      {/* Header */}
      <View style={[styles.header, { backgroundColor: theme.headerBackground }]}>
        <TouchableOpacity style={styles.backButton} onPress={() => router.back()}>
          <Ionicons name="arrow-back" size={24} color={theme.headerText} />
        </TouchableOpacity>
        <Text style={[styles.headerTitle, { color: theme.headerText }]}>{t('statistics.title')}</Text>
        <View style={styles.headerSpacer} />
      </View>

      <ScrollView style={styles.scrollView} contentContainerStyle={styles.scrollContent}>
        {/* Overview Cards */}
        <View style={styles.overviewGrid}>
          <View style={[styles.overviewCard, styles.primaryCard]}>
            <FontAwesome5 name="dumbbell" size={24} color={theme.headerText} />
            <Text style={styles.overviewValue}>{stats.totalWorkouts}</Text>
            <Text style={styles.overviewLabel}>{t('statistics.workouts')}</Text>
          </View>

          <View style={[styles.overviewCard, styles.secondaryCard]}>
            <FontAwesome5 name="clock" size={24} color={theme.primary} />
            <Text style={styles.overviewValue}>{stats.totalMinutes}</Text>
            <Text style={styles.overviewLabel}>{t('statistics.minutes')}</Text>
          </View>

          <View style={[styles.overviewCard, styles.secondaryCard]}>
            <FontAwesome5 name="fire" size={24} color={theme.primary} />
            <Text style={styles.overviewValue}>{stats.currentStreak}</Text>
            <Text style={styles.overviewLabel}>{t('statistics.currentStreak')}</Text>
          </View>

          <View style={[styles.overviewCard, styles.secondaryCard]}>
            <FontAwesome5 name="trophy" size={24} color={theme.primary} />
            <Text style={styles.overviewValue}>{stats.longestStreak}</Text>
            <Text style={styles.overviewLabel}>{t('statistics.longestStreak')}</Text>
          </View>
        </View>

        {/* Level Progress Card */}
        <View style={styles.card}>
          <View style={styles.cardHeader}>
            <FontAwesome5 name="chart-line" size={20} color={theme.primary} />
            <Text style={styles.cardTitle}>{t('statistics.levelProgress')}</Text>
          </View>
          <View style={styles.levelProgressContainer}>
            <View style={styles.levelBadge}>
              <FontAwesome5 name="star" size={20} color={theme.headerText} />
              <Text style={styles.levelNumber}>{stats.level}</Text>
            </View>
            <View style={styles.levelInfo}>
              <Text style={styles.levelLabel}>Level {stats.level}</Text>
              <View style={styles.progressBar}>
                <View style={[styles.progressFill, { width: `${levelProgress}%` }]} />
              </View>
              <Text style={styles.xpText}>{stats.currentLevelXP} / {getXPForLevel(stats.level)} XP ({levelProgress}%)</Text>
            </View>
          </View>
        </View>

        {/* Weekly Activity Chart */}
        <View style={styles.card}>
          <View style={styles.cardHeader}>
            <FontAwesome5 name="calendar-week" size={20} color={theme.primary} />
            <Text style={styles.cardTitle}>{t('statistics.weeklyActivity')}</Text>
          </View>
          <View style={styles.chartContainer}>
            {weeklyActivity.map((count, index) => {
              const maxCount = Math.max(...weeklyActivity, 1);
              const heightPercentage = (count / maxCount) * 100;

              return (
                <View key={index} style={styles.barContainer}>
                  <View style={styles.barWrapper}>
                    <View
                      style={[
                        styles.bar,
                        {
                          height: `${Math.max(heightPercentage, 5)}%`,
                          backgroundColor: count > 0 ? '#F97316' : '#E5E7EB',
                        },
                      ]}
                    >
                      {count > 0 && <Text style={styles.barLabel}>{count}</Text>}
                    </View>
                  </View>
                  <Text style={styles.dayLabel}>{getDayName(index)}</Text>
                </View>
              );
            })}
          </View>
        </View>

        {/* Category Breakdown */}
        <View style={styles.card}>
          <View style={styles.cardHeader}>
            <FontAwesome5 name="chart-pie" size={20} color={theme.primary} />
            <Text style={styles.cardTitle}>{t('statistics.categoryBreakdown')}</Text>
          </View>
          {Object.keys(categoryStats).length > 0 ? (
            <View style={styles.categoriesContainer}>
              {Object.entries(categoryStats).map(([category, count]) => {
                const percentage = ((count / stats.totalWorkouts) * 100).toFixed(0);
                const percentageNum = parseFloat(percentage);

                return (
                  <View key={category} style={styles.categoryRow}>
                    <View style={styles.categoryInfo}>
                      <View
                        style={[
                          styles.categoryIcon,
                          { backgroundColor: getCategoryColor(category) },
                        ]}
                      >
                        <FontAwesome5
                          name={getCategoryIcon(category)}
                          size={16}
                          color={theme.headerText}
                        />
                      </View>
                      <Text style={styles.categoryName}>{getCategoryName(category)}</Text>
                    </View>
                    <View style={styles.categoryStats}>
                      <Text style={styles.categoryCount}>{count}</Text>
                      <View style={styles.categoryProgressBar}>
                        <View
                          style={[
                            styles.categoryProgressFill,
                            {
                              width: `${percentageNum}%` as any,
                              backgroundColor: getCategoryColor(category),
                            },
                          ]}
                        />
                      </View>
                      <Text style={styles.categoryPercentage}>{percentage}%</Text>
                    </View>
                  </View>
                );
              })}
            </View>
          ) : (
            <Text style={styles.emptyText}>{t('statistics.noWorkouts')}</Text>
          )}
        </View>

        {/* Quick Stats */}
        <View style={styles.card}>
          <View style={styles.cardHeader}>
            <FontAwesome5 name="info-circle" size={20} color={theme.primary} />
            <Text style={styles.cardTitle}>{t('statistics.additionalStats')}</Text>
          </View>
          <View style={styles.quickStatsGrid}>
            <View style={styles.quickStatItem}>
              <Text style={styles.quickStatLabel}>{t('statistics.weeklyAverage')}</Text>
              <Text style={styles.quickStatValue}>{avgWorkoutsPerWeek}</Text>
            </View>
            <View style={styles.quickStatItem}>
              <Text style={styles.quickStatLabel}>{t('statistics.categories')}</Text>
              <Text style={styles.quickStatValue}>{totalCategories}</Text>
            </View>
            <View style={styles.quickStatItem}>
              <Text style={styles.quickStatLabel}>{t('statistics.averageTime')}</Text>
              <Text style={styles.quickStatValue}>
                {stats.totalWorkouts > 0
                  ? Math.round(stats.totalMinutes / stats.totalWorkouts)
                  : 0}
                {t('statistics.min')}
              </Text>
            </View>
            <View style={styles.quickStatItem}>
              <Text style={styles.quickStatLabel}>{t('statistics.totalXP')}</Text>
              <Text style={styles.quickStatValue}>{stats.xp}</Text>
            </View>
          </View>
        </View>

        {/* Recent Activity */}
        {recentWorkouts.length > 0 && (
          <View style={styles.card}>
            <View style={styles.cardHeader}>
              <FontAwesome5 name="history" size={20} color={theme.primary} />
              <Text style={styles.cardTitle}>{t('statistics.recentActivity')}</Text>
            </View>
            {recentWorkouts.slice(0, 5).map((workout, index) => (
              <View key={index} style={styles.activityItem}>
                <View
                  style={[
                    styles.activityIcon,
                    { backgroundColor: getCategoryColor(workout.category) },
                  ]}
                >
                  <FontAwesome5
                    name={getCategoryIcon(workout.category)}
                    size={14}
                    color={theme.headerText}
                  />
                </View>
                <View style={styles.activityInfo}>
                  <Text style={styles.activityCategory}>
                    {getCategoryName(workout.category)}
                  </Text>
                  <Text style={styles.activityDate}>
                    {new Date(workout.completedAt.toDate()).toLocaleDateString('he-IL')}
                  </Text>
                </View>
                <View style={styles.activityStats}>
                  <Text style={styles.activityDuration}>{workout.duration} {t('statistics.min')}</Text>
                  <Text style={styles.activityXP}>+{workout.xpEarned} XP</Text>
                </View>
              </View>
            ))}
          </View>
        )}
      </ScrollView>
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
    paddingBottom: 32,
  },
  overviewGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 12,
    marginBottom: 16,
  },
  overviewCard: {
    flex: 1,
    minWidth: '47%',
    borderRadius: 16,
    padding: 16,
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  primaryCard: {
    backgroundColor: '#F97316',
  },
  secondaryCard: {
    backgroundColor: '#FFFFFF',
  },
  overviewValue: {
    fontSize: 32,
    fontWeight: 'bold',
    color: '#1F2937',
    marginTop: 8,
  },
  overviewLabel: {
    fontSize: 14,
    color: '#6B7280',
    marginTop: 4,
  },
  card: {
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
  cardHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 16,
    gap: 8,
  },
  cardTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#1F2937',
  },
  levelProgressContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 16,
  },
  levelBadge: {
    width: 60,
    height: 60,
    borderRadius: 30,
    backgroundColor: '#F97316',
    justifyContent: 'center',
    alignItems: 'center',
    flexDirection: 'row',
    gap: 4,
  },
  levelNumber: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#FFFFFF',
  },
  levelInfo: {
    flex: 1,
  },
  levelLabel: {
    fontSize: 16,
    fontWeight: '600',
    color: '#1F2937',
    marginBottom: 8,
  },
  progressBar: {
    height: 12,
    backgroundColor: '#E5E7EB',
    borderRadius: 6,
    overflow: 'hidden',
    marginBottom: 6,
  },
  progressFill: {
    height: '100%',
    backgroundColor: '#F97316',
    borderRadius: 6,
  },
  xpText: {
    fontSize: 12,
    color: '#6B7280',
  },
  chartContainer: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    alignItems: 'flex-end',
    height: 150,
    paddingVertical: 16,
  },
  barContainer: {
    flex: 1,
    alignItems: 'center',
    gap: 8,
  },
  barWrapper: {
    flex: 1,
    width: '100%',
    justifyContent: 'flex-end',
    alignItems: 'center',
  },
  bar: {
    width: '70%',
    borderRadius: 6,
    justifyContent: 'center',
    alignItems: 'center',
    minHeight: 5,
  },
  barLabel: {
    fontSize: 10,
    fontWeight: 'bold',
    color: '#FFFFFF',
  },
  dayLabel: {
    fontSize: 12,
    color: '#6B7280',
    fontWeight: '600',
  },
  categoriesContainer: {
    gap: 16,
  },
  categoryRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  categoryInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    flex: 1,
  },
  categoryIcon: {
    width: 36,
    height: 36,
    borderRadius: 18,
    justifyContent: 'center',
    alignItems: 'center',
  },
  categoryName: {
    fontSize: 16,
    fontWeight: '600',
    color: '#1F2937',
  },
  categoryStats: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  categoryCount: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#1F2937',
    minWidth: 24,
    textAlign: 'right',
  },
  categoryProgressBar: {
    width: 60,
    height: 6,
    backgroundColor: '#E5E7EB',
    borderRadius: 3,
    overflow: 'hidden',
  },
  categoryProgressFill: {
    height: '100%',
    borderRadius: 3,
  },
  categoryPercentage: {
    fontSize: 14,
    fontWeight: '600',
    color: '#6B7280',
    minWidth: 36,
  },
  emptyText: {
    fontSize: 14,
    color: '#9CA3AF',
    textAlign: 'center',
    paddingVertical: 16,
  },
  quickStatsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 16,
  },
  quickStatItem: {
    flex: 1,
    minWidth: '45%',
    backgroundColor: '#F9FAFB',
    padding: 16,
    borderRadius: 12,
    alignItems: 'center',
  },
  quickStatLabel: {
    fontSize: 12,
    color: '#6B7280',
    marginBottom: 8,
  },
  quickStatValue: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#F97316',
  },
  activityItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#F3F4F6',
  },
  activityIcon: {
    width: 32,
    height: 32,
    borderRadius: 16,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  activityInfo: {
    flex: 1,
  },
  activityCategory: {
    fontSize: 14,
    fontWeight: '600',
    color: '#1F2937',
    marginBottom: 2,
  },
  activityDate: {
    fontSize: 12,
    color: '#9CA3AF',
  },
  activityStats: {
    alignItems: 'flex-end',
  },
  activityDuration: {
    fontSize: 14,
    fontWeight: '600',
    color: '#6B7280',
    marginBottom: 2,
  },
  activityXP: {
    fontSize: 12,
    color: '#F97316',
    fontWeight: '600',
  },
});
