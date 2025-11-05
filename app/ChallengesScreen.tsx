import { useRouter } from 'expo-router';
import { useCallback, useState } from 'react';
import { ScrollView, StyleSheet, Text, TouchableOpacity, View, ActivityIndicator } from 'react-native';
import { FontAwesome5, Ionicons } from '@expo/vector-icons';
import { useFocusEffect } from '@react-navigation/native';
import { useTranslation } from 'react-i18next';
import { auth } from '../config/firebase';
import { useTheme } from '../contexts/ThemeContext';
import {
  getUserChallenges,
  initializeChallenges,
  checkAndUpdateChallenges,
  Challenge,
  getTimeUntilExpiration,
  getChallengeTypeColor,
  getChallengeDifficultyColor
} from '../utils/challenges';

export default function ChallengesScreen() {
  const router = useRouter();
  const { theme } = useTheme();
  const { t } = useTranslation();
  const [challenges, setChallenges] = useState<Challenge[]>([]);
  const [loading, setLoading] = useState(true);

  useFocusEffect(
    useCallback(() => {
      loadChallenges();
    }, [])
  );

  const loadChallenges = async () => {
    const currentUser = auth.currentUser;
    if (!currentUser) {
      setLoading(false);
      return;
    }

    try {
      // Initialize challenges if needed
      await initializeChallenges(currentUser.uid);

      // Check and update challenge progress
      await checkAndUpdateChallenges(currentUser.uid);

      // Load challenges
      const userChallenges = await getUserChallenges(currentUser.uid);
      setChallenges(userChallenges);
    } catch (error) {
      console.error('Error loading challenges:', error);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color={theme.primary} />
      </View>
    );
  }

  // Sample challenges data (fallback if Firebase fails)
  const sampleChallenges: Challenge[] = challenges.length > 0 ? challenges : [
    // Daily Challenges
    {
      id: '1',
      type: 'daily',
      title: 'צעד ראשון',
      description: 'השלם אימון אחד היום',
      progress: 0,
      target: 1,
      xpReward: 50,
      completed: false,
      difficulty: 'easy',
      requirement: { type: 'workout_count' },
    },
    {
      id: '2',
      type: 'daily',
      title: 'רק עוד 10 דקות',
      description: 'התאמן לפחות 10 דקות',
      progress: 0,
      target: 10,
      xpReward: 30,
      completed: false,
      difficulty: 'easy',
      requirement: { type: 'workout_minutes' },
    },
    {
      id: '3',
      type: 'daily',
      title: 'גיבור סרטונים',
      description: 'צפה ב-3 סרטוני אימון',
      progress: 1,
      target: 3,
      xpReward: 40,
      completed: false,
      difficulty: 'easy',
      requirement: { type: 'video_count' },
    },

    // Weekly Challenges
    {
      id: '4',
      type: 'weekly',
      title: 'מלך הזריקות',
      description: 'השלם 5 אימוני זריקות השבוע',
      progress: 2,
      target: 5,
      xpReward: 200,
      badgeReward: 'שדכן הזריקות',
      completed: false,
      difficulty: 'medium',
      requirement: { type: 'category_count', category: 'shooting' },
    },
    {
      id: '5',
      type: 'weekly',
      title: 'שובר שיאים',
      description: 'צבור 500 XP השבוע',
      progress: 113,
      target: 500,
      xpReward: 150,
      completed: false,
      difficulty: 'medium',
      requirement: { type: 'xp_earned' },
    },
    {
      id: '6',
      type: 'weekly',
      title: 'גיבור הקבוצה',
      description: 'היה בין 3 המובילים בליגה השבועית',
      progress: 0,
      target: 1,
      xpReward: 250,
      badgeReward: 'כוכב הקבוצה',
      completed: false,
      difficulty: 'hard',
      requirement: { type: 'leaderboard_position' },
    },

    // Special Challenges
    {
      id: '7',
      type: 'special',
      title: 'אתגר סוף השבוע',
      description: 'השלם 3 אימונים ביום שישי-שבת',
      progress: 0,
      target: 3,
      xpReward: 300,
      badgeReward: 'לוחם סופ"ש',
      completed: false,
      difficulty: 'hard',
      requirement: { type: 'workout_count' },
    },
    {
      id: '8',
      type: 'special',
      title: 'אלוף הרצף',
      description: 'שמור על רצף של 7 ימים',
      progress: 5,
      target: 7,
      xpReward: 400,
      badgeReward: 'מלך הרצף',
      completed: false,
      difficulty: 'hard',
      requirement: { type: 'streak_days' },
    },
  ];

  const activeChallenges = sampleChallenges;

  const getDifficultyColor = (difficulty: string) => {
    switch (difficulty) {
      case 'easy': return '#10B981';
      case 'medium': return '#F59E0B';
      case 'hard': return '#EF4444';
      default: return '#6B7280';
    }
  };

  const getDifficultyLabel = (difficulty: string) => {
    return t(`challenges.${difficulty}`) || '';
  };

  const getTypeIcon = (type: string) => {
    switch (type) {
      case 'daily': return 'calendar-day';
      case 'weekly': return 'calendar-week';
      case 'special': return 'star';
      default: return 'trophy';
    }
  };

  const getTypeColor = (type: string) => {
    switch (type) {
      case 'daily': return '#3B82F6';
      case 'weekly': return '#8B5CF6';
      case 'special': return '#F59E0B';
      default: return '#F97316';
    }
  };

  const getTypeLabel = (type: string) => {
    return t(`challenges.${type}`) || '';
  };

  const dailyChallenges = activeChallenges.filter(c => c.type === 'daily' && !c.completed);
  const weeklyChallenges = activeChallenges.filter(c => c.type === 'weekly' && !c.completed);
  const specialChallenges = activeChallenges.filter(c => c.type === 'special' && !c.completed);
  const completedChallenges = activeChallenges.filter(c => c.completed);

  const totalXPAvailable = activeChallenges
    .filter(c => !c.completed)
    .reduce((sum, c) => sum + c.xpReward, 0);

  return (
    <View style={[styles.container, { backgroundColor: theme.background }]}>
      {/* Header */}
      <View style={[styles.header, { backgroundColor: theme.headerBackground }]}>
        <TouchableOpacity style={styles.backButton} onPress={() => router.back()}>
          <Ionicons name="arrow-forward" size={24} color={theme.headerText} />
        </TouchableOpacity>
        <Text style={[styles.headerTitle, { color: theme.headerText }]}>{t('challenges.title')}</Text>
        <View style={styles.headerSpacer} />
      </View>

      <ScrollView style={styles.scrollView} showsVerticalScrollIndicator={false}>
        <View style={styles.content}>
          {/* Summary Card */}
          <View style={styles.summaryCard}>
            <View style={styles.summaryRow}>
              <View style={styles.summaryItem}>
                <FontAwesome5 name="trophy" size={24} color={theme.primary} />
                <Text style={styles.summaryValue}>{dailyChallenges.length + weeklyChallenges.length + specialChallenges.length}</Text>
                <Text style={styles.summaryLabel}>{t('challenges.activeChallenges')}</Text>
              </View>
              <View style={styles.summaryDivider} />
              <View style={styles.summaryItem}>
                <FontAwesome5 name="star" size={24} color="#FFD700" />
                <Text style={styles.summaryValue}>{totalXPAvailable}</Text>
                <Text style={styles.summaryLabel}>{t('challenges.availableXP')}</Text>
              </View>
              <View style={styles.summaryDivider} />
              <View style={styles.summaryItem}>
                <FontAwesome5 name="check-circle" size={24} color="#10B981" />
                <Text style={styles.summaryValue}>{completedChallenges.length}</Text>
                <Text style={styles.summaryLabel}>{t('challenges.completed')}</Text>
              </View>
            </View>
          </View>

          {/* Daily Challenges */}
          {dailyChallenges.length > 0 && (
            <View style={styles.section}>
              <View style={styles.sectionHeader}>
                <View style={[styles.typeIcon, { backgroundColor: getTypeColor('daily') }]}>
                  <FontAwesome5 name={getTypeIcon('daily')} size={16} color={theme.headerText} />
                </View>
                <Text style={styles.sectionTitle}>{t('challenges.dailyChallenges')}</Text>
                <View style={styles.sectionBadge}>
                  <Text style={styles.sectionBadgeText}>{dailyChallenges.length}</Text>
                </View>
              </View>

              {dailyChallenges.map((challenge) => (
                <TouchableOpacity key={challenge.id} style={styles.challengeCard}>
                  <View style={styles.challengeHeader}>
                    <View style={styles.challengeTitleRow}>
                      <Text style={styles.challengeTitle}>{challenge.title}</Text>
                      <View
                        style={[
                          styles.difficultyBadge,
                          { backgroundColor: getDifficultyColor(challenge.difficulty) + '20' },
                        ]}
                      >
                        <Text
                          style={[
                            styles.difficultyText,
                            { color: getDifficultyColor(challenge.difficulty) },
                          ]}
                        >
                          {getDifficultyLabel(challenge.difficulty)}
                        </Text>
                      </View>
                    </View>
                    {challenge.expiresAt && (
                      <View style={styles.expiresRow}>
                        <FontAwesome5 name="clock" size={12} color="#9CA3AF" />
                        <Text style={styles.expiresText}>{getTimeUntilExpiration(challenge.expiresAt)}</Text>
                      </View>
                    )}
                  </View>

                  <Text style={styles.challengeDescription}>{challenge.description}</Text>

                  {/* Progress */}
                  <View style={styles.progressSection}>
                    <View style={styles.progressInfo}>
                      <Text style={styles.progressText}>
                        {challenge.progress}/{challenge.target}
                      </Text>
                      <Text style={styles.progressPercentage}>
                        {Math.round((challenge.progress / challenge.target) * 100)}%
                      </Text>
                    </View>
                    <View style={styles.progressBar}>
                      <View
                        style={[
                          styles.progressFill,
                          {
                            width: `${Math.min((challenge.progress / challenge.target) * 100, 100)}%`,
                            backgroundColor: getTypeColor(challenge.type),
                          },
                        ]}
                      />
                    </View>
                  </View>

                  {/* Rewards */}
                  <View style={styles.rewardsRow}>
                    <View style={styles.rewardItem}>
                      <FontAwesome5 name="star" size={12} color={theme.primary} />
                      <Text style={styles.rewardText}>+{challenge.xpReward} XP</Text>
                    </View>
                    {challenge.badgeReward && (
                      <View style={styles.rewardItem}>
                        <FontAwesome5 name="award" size={12} color="#8B5CF6" />
                        <Text style={styles.rewardText}>{challenge.badgeReward}</Text>
                      </View>
                    )}
                  </View>
                </TouchableOpacity>
              ))}
            </View>
          )}

          {/* Weekly Challenges */}
          {weeklyChallenges.length > 0 && (
            <View style={styles.section}>
              <View style={styles.sectionHeader}>
                <View style={[styles.typeIcon, { backgroundColor: getTypeColor('weekly') }]}>
                  <FontAwesome5 name={getTypeIcon('weekly')} size={16} color={theme.headerText} />
                </View>
                <Text style={styles.sectionTitle}>{t('challenges.weeklyChallenges')}</Text>
                <View style={styles.sectionBadge}>
                  <Text style={styles.sectionBadgeText}>{weeklyChallenges.length}</Text>
                </View>
              </View>

              {weeklyChallenges.map((challenge) => (
                <TouchableOpacity key={challenge.id} style={styles.challengeCard}>
                  <View style={styles.challengeHeader}>
                    <View style={styles.challengeTitleRow}>
                      <Text style={styles.challengeTitle}>{challenge.title}</Text>
                      <View
                        style={[
                          styles.difficultyBadge,
                          { backgroundColor: getDifficultyColor(challenge.difficulty) + '20' },
                        ]}
                      >
                        <Text
                          style={[
                            styles.difficultyText,
                            { color: getDifficultyColor(challenge.difficulty) },
                          ]}
                        >
                          {getDifficultyLabel(challenge.difficulty)}
                        </Text>
                      </View>
                    </View>
                    {challenge.expiresAt && (
                      <View style={styles.expiresRow}>
                        <FontAwesome5 name="clock" size={12} color="#9CA3AF" />
                        <Text style={styles.expiresText}>{getTimeUntilExpiration(challenge.expiresAt)}</Text>
                      </View>
                    )}
                  </View>

                  <Text style={styles.challengeDescription}>{challenge.description}</Text>

                  <View style={styles.progressSection}>
                    <View style={styles.progressInfo}>
                      <Text style={styles.progressText}>
                        {challenge.progress}/{challenge.target}
                      </Text>
                      <Text style={styles.progressPercentage}>
                        {Math.round((challenge.progress / challenge.target) * 100)}%
                      </Text>
                    </View>
                    <View style={styles.progressBar}>
                      <View
                        style={[
                          styles.progressFill,
                          {
                            width: `${Math.min((challenge.progress / challenge.target) * 100, 100)}%`,
                            backgroundColor: getTypeColor(challenge.type),
                          },
                        ]}
                      />
                    </View>
                  </View>

                  <View style={styles.rewardsRow}>
                    <View style={styles.rewardItem}>
                      <FontAwesome5 name="star" size={12} color={theme.primary} />
                      <Text style={styles.rewardText}>+{challenge.xpReward} XP</Text>
                    </View>
                    {challenge.badgeReward && (
                      <View style={styles.rewardItem}>
                        <FontAwesome5 name="award" size={12} color="#8B5CF6" />
                        <Text style={styles.rewardText}>{challenge.badgeReward}</Text>
                      </View>
                    )}
                  </View>
                </TouchableOpacity>
              ))}
            </View>
          )}

          {/* Special Challenges */}
          {specialChallenges.length > 0 && (
            <View style={styles.section}>
              <View style={styles.sectionHeader}>
                <View style={[styles.typeIcon, { backgroundColor: getTypeColor('special') }]}>
                  <FontAwesome5 name={getTypeIcon('special')} size={16} color={theme.headerText} />
                </View>
                <Text style={styles.sectionTitle}>{t('challenges.specialChallenges')}</Text>
                <View style={styles.sectionBadge}>
                  <Text style={styles.sectionBadgeText}>{specialChallenges.length}</Text>
                </View>
              </View>

              {specialChallenges.map((challenge) => (
                <TouchableOpacity key={challenge.id} style={[styles.challengeCard, styles.specialCard]}>
                  <View style={styles.challengeHeader}>
                    <View style={styles.challengeTitleRow}>
                      <Text style={styles.challengeTitle}>{challenge.title}</Text>
                      <View
                        style={[
                          styles.difficultyBadge,
                          { backgroundColor: getDifficultyColor(challenge.difficulty) + '20' },
                        ]}
                      >
                        <Text
                          style={[
                            styles.difficultyText,
                            { color: getDifficultyColor(challenge.difficulty) },
                          ]}
                        >
                          {getDifficultyLabel(challenge.difficulty)}
                        </Text>
                      </View>
                    </View>
                    {challenge.expiresAt && (
                      <View style={styles.expiresRow}>
                        <FontAwesome5 name="clock" size={12} color="#9CA3AF" />
                        <Text style={styles.expiresText}>{getTimeUntilExpiration(challenge.expiresAt)}</Text>
                      </View>
                    )}
                  </View>

                  <Text style={styles.challengeDescription}>{challenge.description}</Text>

                  <View style={styles.progressSection}>
                    <View style={styles.progressInfo}>
                      <Text style={styles.progressText}>
                        {challenge.progress}/{challenge.target}
                      </Text>
                      <Text style={styles.progressPercentage}>
                        {Math.round((challenge.progress / challenge.target) * 100)}%
                      </Text>
                    </View>
                    <View style={styles.progressBar}>
                      <View
                        style={[
                          styles.progressFill,
                          {
                            width: `${Math.min((challenge.progress / challenge.target) * 100, 100)}%`,
                            backgroundColor: getTypeColor(challenge.type),
                          },
                        ]}
                      />
                    </View>
                  </View>

                  <View style={styles.rewardsRow}>
                    <View style={styles.rewardItem}>
                      <FontAwesome5 name="star" size={12} color={theme.primary} />
                      <Text style={styles.rewardText}>+{challenge.xpReward} XP</Text>
                    </View>
                    {challenge.badgeReward && (
                      <View style={styles.rewardItem}>
                        <FontAwesome5 name="award" size={12} color="#8B5CF6" />
                        <Text style={styles.rewardText}>{challenge.badgeReward}</Text>
                      </View>
                    )}
                  </View>
                </TouchableOpacity>
              ))}
            </View>
          )}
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
    fontSize: 24,
    fontWeight: 'bold',
    color: '#FFFFFF',
  },
  headerSpacer: {
    width: 40,
  },
  scrollView: {
    flex: 1,
  },
  content: {
    padding: 16,
    paddingBottom: 40,
  },
  summaryCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    padding: 20,
    marginBottom: 20,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  summaryRow: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    alignItems: 'center',
  },
  summaryItem: {
    alignItems: 'center',
  },
  summaryValue: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#1F2937',
    marginTop: 8,
    marginBottom: 4,
  },
  summaryLabel: {
    fontSize: 12,
    color: '#6B7280',
  },
  summaryDivider: {
    width: 1,
    height: 40,
    backgroundColor: '#E5E7EB',
  },
  section: {
    marginBottom: 24,
  },
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12,
    gap: 10,
  },
  typeIcon: {
    width: 32,
    height: 32,
    borderRadius: 16,
    justifyContent: 'center',
    alignItems: 'center',
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#1F2937',
    flex: 1,
  },
  sectionBadge: {
    backgroundColor: '#F3F4F6',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 12,
  },
  sectionBadgeText: {
    fontSize: 12,
    fontWeight: 'bold',
    color: '#6B7280',
  },
  challengeCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    padding: 16,
    marginBottom: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  specialCard: {
    borderWidth: 2,
    borderColor: '#F59E0B',
    backgroundColor: '#FFFBEB',
  },
  challengeHeader: {
    marginBottom: 12,
  },
  challengeTitleRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 6,
  },
  challengeTitle: {
    fontSize: 17,
    fontWeight: 'bold',
    color: '#1F2937',
    flex: 1,
  },
  difficultyBadge: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 8,
  },
  difficultyText: {
    fontSize: 11,
    fontWeight: '600',
  },
  expiresRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  expiresText: {
    fontSize: 12,
    color: '#9CA3AF',
  },
  challengeDescription: {
    fontSize: 14,
    color: '#6B7280',
    marginBottom: 16,
    lineHeight: 20,
  },
  progressSection: {
    marginBottom: 12,
  },
  progressInfo: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  progressText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#1F2937',
  },
  progressPercentage: {
    fontSize: 14,
    fontWeight: 'bold',
    color: '#F97316',
  },
  progressBar: {
    height: 10,
    backgroundColor: '#E5E7EB',
    borderRadius: 5,
    overflow: 'hidden',
  },
  progressFill: {
    height: '100%',
    borderRadius: 5,
  },
  rewardsRow: {
    flexDirection: 'row',
    gap: 12,
  },
  rewardItem: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#F9FAFB',
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 8,
    gap: 6,
  },
  rewardText: {
    fontSize: 12,
    fontWeight: '600',
    color: '#1F2937',
  },
});
