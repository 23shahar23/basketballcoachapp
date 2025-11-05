import { useRouter, useLocalSearchParams } from 'expo-router';
import { useState, useEffect } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, ScrollView, ActivityIndicator } from 'react-native';
import { FontAwesome5 } from '@expo/vector-icons';
import { auth } from '../config/firebase';
import { completeWorkout, initializeUserStats } from '../utils/gamification';
import { updateStreak } from '../utils/streaks';
import { checkAndUnlockBadges, Badge, getRarityColor } from '../utils/badges';
import { checkAndUpdateChallenges, Challenge } from '../utils/challenges';
import { useTheme } from '../contexts/ThemeContext';

export default function WorkoutCompletionScreen() {
  const router = useRouter();
  const { theme } = useTheme();
  const params = useLocalSearchParams();
  const user = auth.currentUser;

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [completionData, setCompletionData] = useState<{
    xpEarned: number;
    leveledUp: boolean;
    newLevel: number;
    totalXP: number;
    streakInfo: {
      newStreak: number;
      milestoneReached: boolean;
      milestoneMessage: string | null;
      bonusXP: number;
    };
    newBadges: Badge[];
    completedChallenges: Challenge[];
  } | null>(null);

  useEffect(() => {
    processWorkoutCompletion();
  }, []);

  const processWorkoutCompletion = async () => {
    if (!user) {
      setError('משתמש לא מחובר');
      setLoading(false);
      return;
    }

    // Extract workout data from params
    const workoutId = params.workoutId as string;
    const workoutTitle = params.workoutTitle as string;
    const category = params.category as string;
    const difficulty = params.difficulty as 'beginner' | 'intermediate' | 'advanced';
    const duration = parseInt(params.duration as string);

    let workoutResult, streakResult, newBadges, completedChallenges;

    try {
      // 0. Initialize user stats if needed
      await initializeUserStats(user.uid);

      // 1. Complete workout and award XP (CRITICAL - must succeed)
      try {
        workoutResult = await completeWorkout(user.uid, workoutId, {
          title: workoutTitle,
          category,
          duration,
          difficulty,
        });
        console.log('✅ Workout saved and XP awarded');
      } catch (err) {
        console.error('❌ CRITICAL: Failed to save workout:', err);
        setError('שגיאה בשמירת האימון. אנא נסה שוב.');
        setLoading(false);
        return; // Stop here if workout save fails
      }

      // 2. Update streak (non-critical - continue even if fails)
      try {
        streakResult = await updateStreak(user.uid);
        console.log('✅ Streak updated');
      } catch (err) {
        console.warn('⚠️ Streak update failed, using fallback:', err);
        streakResult = {
          streak: 0,
          bonusXP: 0,
          isNewStreak: false,
          milestoneReached: false
        };
      }

      // 3. Check for newly unlocked badges (non-critical)
      try {
        newBadges = await checkAndUnlockBadges(user.uid);
        console.log('✅ Badges checked');
      } catch (err) {
        console.warn('⚠️ Badge check failed, using fallback:', err);
        newBadges = [];
      }

      // 4. Check and update challenges (non-critical)
      try {
        completedChallenges = await checkAndUpdateChallenges(user.uid);
        console.log('✅ Challenges updated');
      } catch (err) {
        console.warn('⚠️ Challenges update failed, using fallback:', err);
        completedChallenges = [];
      }

      // Set all data
      setCompletionData({
        xpEarned: workoutResult.xpEarned,
        leveledUp: workoutResult.leveledUp,
        newLevel: workoutResult.newLevel,
        totalXP: workoutResult.totalXP,
        streakInfo: streakResult,
        newBadges,
        completedChallenges,
      });

      console.log('✅ Workout completion processed successfully');
    } catch (err) {
      console.error('❌ Unexpected error processing workout completion:', err);
      setError('שגיאה לא צפויה. אנא נסה שוב.');
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color={theme.primary} />
        <Text style={styles.loadingText}>שומר את האימון...</Text>
      </View>
    );
  }

  if (error || !completionData) {
    return (
      <View style={styles.errorContainer}>
        <FontAwesome5 name="exclamation-circle" size={60} color="#EF4444" />
        <Text style={styles.errorText}>{error || 'שגיאה לא ידועה'}</Text>
        <TouchableOpacity
          style={styles.errorButton}
          onPress={() => router.replace('/(tabs)/home')}
        >
          <Text style={styles.errorButtonText}>חזור לדף הבית</Text>
        </TouchableOpacity>
      </View>
    );
  }

  const { xpEarned, leveledUp, newLevel, totalXP, streakInfo, newBadges, completedChallenges } = completionData;
  const totalXPEarned = xpEarned + streakInfo.bonusXP;

  return (
    <View style={[styles.container, { backgroundColor: theme.background }]}>
      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        {/* Celebration Header */}
        <View style={styles.celebrationHeader}>
          <FontAwesome5 name="trophy" size={80} color={theme.primary} />
          <Text style={styles.celebrationTitle}>כל הכבוד!</Text>
          <Text style={styles.celebrationSubtitle}>סיימת את האימון בהצלחה</Text>
        </View>

        {/* Level Up Card (if leveled up) */}
        {leveledUp && (
          <View style={[styles.card, styles.levelUpCard]}>
            <View style={styles.levelUpBadge}>
              <FontAwesome5 name="star" size={40} color={theme.headerText} />
            </View>
            <Text style={styles.levelUpTitle}>עלית רמה!</Text>
            <Text style={styles.levelUpLevel}>Level {newLevel}</Text>
            <Text style={styles.levelUpMessage}>אתה הולך חזק!</Text>
          </View>
        )}

        {/* XP Earned Card */}
        <View style={styles.card}>
          <View style={styles.cardHeader}>
            <FontAwesome5 name="coins" size={24} color="#FFD700" />
            <Text style={styles.cardTitle}>XP שהרווחת</Text>
          </View>
          <View style={styles.xpBreakdown}>
            <View style={styles.xpRow}>
              <Text style={styles.xpLabel}>אימון:</Text>
              <Text style={styles.xpValue}>+{xpEarned} XP</Text>
            </View>
            {streakInfo.bonusXP > 0 && (
              <View style={styles.xpRow}>
                <Text style={styles.xpLabel}>בונוס רצף:</Text>
                <Text style={[styles.xpValue, styles.bonusXP]}>+{streakInfo.bonusXP} XP</Text>
              </View>
            )}
            <View style={styles.xpDivider} />
            <View style={styles.xpRow}>
              <Text style={styles.xpTotalLabel}>סך הכל:</Text>
              <Text style={styles.xpTotalValue}>+{totalXPEarned} XP</Text>
            </View>
          </View>
          <Text style={styles.totalXPText}>סך הכל XP: {totalXP}</Text>
        </View>

        {/* Streak Card */}
        <View style={styles.card}>
          <View style={styles.cardHeader}>
            <FontAwesome5 name="fire" size={24} color={theme.primary} />
            <Text style={styles.cardTitle}>רצף אימונים</Text>
          </View>
          <View style={styles.streakContent}>
            <Text style={styles.streakNumber}>{streakInfo.newStreak}</Text>
            <Text style={styles.streakLabel}>ימים ברצף</Text>
            {streakInfo.milestoneReached && streakInfo.milestoneMessage && (
              <View style={styles.milestoneBadge}>
                <Text style={styles.milestoneText}>{streakInfo.milestoneMessage}</Text>
              </View>
            )}
          </View>
        </View>

        {/* New Badges Card (if any) */}
        {newBadges.length > 0 && (
          <View style={styles.card}>
            <View style={styles.cardHeader}>
              <FontAwesome5 name="award" size={24} color={theme.primary} />
              <Text style={styles.cardTitle}>תגים חדשים!</Text>
            </View>
            <View style={styles.badgesGrid}>
              {newBadges.map((badge) => (
                <View
                  key={badge.id}
                  style={[
                    styles.badgeCard,
                    { borderColor: getRarityColor(badge.rarity) },
                  ]}
                >
                  <Text style={styles.badgeEmoji}>{badge.emoji}</Text>
                  <Text style={styles.badgeName}>{badge.nameHe}</Text>
                  <Text style={styles.badgeDescription}>{badge.descriptionHe}</Text>
                </View>
              ))}
            </View>
          </View>
        )}

        {/* Completed Challenges Card (if any) */}
        {completedChallenges.length > 0 && (
          <View style={styles.card}>
            <View style={styles.cardHeader}>
              <FontAwesome5 name="trophy" size={24} color="#FFD700" />
              <Text style={styles.cardTitle}>אתגרים שהושלמו! 🎉</Text>
            </View>
            <View style={styles.challengesContainer}>
              {completedChallenges.map((challenge) => (
                <View key={challenge.id} style={styles.challengeCompletedCard}>
                  <View style={styles.challengeCompletedHeader}>
                    <FontAwesome5 name="check-circle" size={20} color="#10B981" />
                    <Text style={styles.challengeCompletedTitle}>{challenge.title}</Text>
                  </View>
                  <Text style={styles.challengeCompletedDescription}>{challenge.description}</Text>
                  <View style={styles.challengeRewards}>
                    <View style={styles.challengeRewardItem}>
                      <FontAwesome5 name="star" size={14} color={theme.primary} />
                      <Text style={styles.challengeRewardText}>+{challenge.xpReward} XP</Text>
                    </View>
                    {challenge.badgeReward && (
                      <View style={styles.challengeRewardItem}>
                        <FontAwesome5 name="award" size={14} color="#8B5CF6" />
                        <Text style={styles.challengeRewardText}>תג מיוחד!</Text>
                      </View>
                    )}
                  </View>
                </View>
              ))}
            </View>
          </View>
        )}

        {/* Workout Summary */}
        <View style={styles.summaryCard}>
          <Text style={styles.summaryTitle}>{params.workoutTitle}</Text>
          <View style={styles.summaryStats}>
            <View style={styles.summaryItem}>
              <FontAwesome5 name="clock" size={16} color="#9CA3AF" />
              <Text style={styles.summaryText}>{params.duration} דק׳</Text>
            </View>
            <View style={styles.summaryDivider} />
            <View style={styles.summaryItem}>
              <FontAwesome5 name="dumbbell" size={16} color="#9CA3AF" />
              <Text style={styles.summaryText}>
                {params.difficulty === 'beginner'
                  ? 'מתחיל'
                  : params.difficulty === 'intermediate'
                  ? 'ביניים'
                  : 'מתקדם'}
              </Text>
            </View>
          </View>
        </View>
      </ScrollView>

      {/* Action Buttons */}
      <View style={styles.buttonContainer}>
        <TouchableOpacity
          style={styles.primaryButton}
          onPress={() => router.replace('/(tabs)/home')}
        >
          <Text style={styles.primaryButtonText}>חזור לדף הבית</Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={styles.secondaryButton}
          onPress={() => router.push('/WeeklyBoardScreen')}
        >
          <Text style={styles.secondaryButtonText}>לוח אימונים</Text>
        </TouchableOpacity>
      </View>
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
  loadingText: {
    marginTop: 16,
    fontSize: 16,
    color: '#6B7280',
  },
  errorContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
    backgroundColor: '#F3F4F6',
  },
  errorText: {
    fontSize: 18,
    color: '#1F2937',
    textAlign: 'center',
    marginTop: 20,
    marginBottom: 30,
  },
  errorButton: {
    backgroundColor: '#F97316',
    paddingHorizontal: 32,
    paddingVertical: 16,
    borderRadius: 12,
  },
  errorButtonText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: 'bold',
  },
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    padding: 20,
    paddingBottom: 120,
  },
  celebrationHeader: {
    alignItems: 'center',
    paddingVertical: 40,
  },
  celebrationTitle: {
    fontSize: 36,
    fontWeight: 'bold',
    color: '#1F2937',
    marginTop: 20,
  },
  celebrationSubtitle: {
    fontSize: 18,
    color: '#6B7280',
    marginTop: 8,
  },
  card: {
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    padding: 20,
    marginBottom: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  levelUpCard: {
    backgroundColor: '#F97316',
    alignItems: 'center',
    paddingVertical: 30,
  },
  levelUpBadge: {
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: 'rgba(255, 255, 255, 0.2)',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 16,
  },
  levelUpTitle: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#FFFFFF',
    marginBottom: 8,
  },
  levelUpLevel: {
    fontSize: 40,
    fontWeight: 'bold',
    color: '#FFFFFF',
    marginBottom: 8,
  },
  levelUpMessage: {
    fontSize: 16,
    color: '#FFFFFF',
  },
  cardHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 16,
    gap: 12,
  },
  cardTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#1F2937',
  },
  xpBreakdown: {
    marginBottom: 12,
  },
  xpRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 8,
  },
  xpLabel: {
    fontSize: 16,
    color: '#6B7280',
  },
  xpValue: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#1F2937',
  },
  bonusXP: {
    color: '#F97316',
  },
  xpDivider: {
    height: 1,
    backgroundColor: '#E5E7EB',
    marginVertical: 8,
  },
  xpTotalLabel: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#1F2937',
  },
  xpTotalValue: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#F97316',
  },
  totalXPText: {
    fontSize: 14,
    color: '#9CA3AF',
    textAlign: 'center',
    marginTop: 8,
  },
  streakContent: {
    alignItems: 'center',
    paddingVertical: 16,
  },
  streakNumber: {
    fontSize: 64,
    fontWeight: 'bold',
    color: '#F97316',
  },
  streakLabel: {
    fontSize: 18,
    color: '#6B7280',
    marginTop: 8,
  },
  milestoneBadge: {
    backgroundColor: '#FEF3C7',
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 20,
    marginTop: 16,
  },
  milestoneText: {
    fontSize: 16,
    color: '#92400E',
    fontWeight: '600',
    textAlign: 'center',
  },
  badgesGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 12,
  },
  badgeCard: {
    flex: 1,
    minWidth: '45%',
    backgroundColor: '#F9FAFB',
    borderRadius: 12,
    padding: 16,
    alignItems: 'center',
    borderWidth: 2,
  },
  badgeEmoji: {
    fontSize: 40,
    marginBottom: 8,
  },
  badgeName: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#1F2937',
    textAlign: 'center',
    marginBottom: 4,
  },
  badgeDescription: {
    fontSize: 12,
    color: '#6B7280',
    textAlign: 'center',
  },
  summaryCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    padding: 20,
    marginBottom: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  summaryTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#1F2937',
    textAlign: 'center',
    marginBottom: 12,
  },
  summaryStats: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    gap: 16,
  },
  summaryItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  summaryDivider: {
    width: 1,
    height: 20,
    backgroundColor: '#E5E7EB',
  },
  summaryText: {
    fontSize: 14,
    color: '#6B7280',
  },
  buttonContainer: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    padding: 20,
    backgroundColor: '#F3F4F6',
    borderTopWidth: 1,
    borderTopColor: '#E5E7EB',
    gap: 12,
  },
  primaryButton: {
    backgroundColor: '#F97316',
    paddingVertical: 16,
    borderRadius: 12,
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  primaryButtonText: {
    color: '#FFFFFF',
    fontSize: 18,
    fontWeight: 'bold',
  },
  secondaryButton: {
    backgroundColor: '#FFFFFF',
    paddingVertical: 16,
    borderRadius: 12,
    alignItems: 'center',
    borderWidth: 2,
    borderColor: '#F97316',
  },
  secondaryButtonText: {
    color: '#F97316',
    fontSize: 18,
    fontWeight: 'bold',
  },
  challengesContainer: {
    gap: 12,
  },
  challengeCompletedCard: {
    backgroundColor: '#F0FDF4',
    borderRadius: 12,
    padding: 16,
    borderWidth: 2,
    borderColor: '#10B981',
  },
  challengeCompletedHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginBottom: 8,
  },
  challengeCompletedTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#1F2937',
    flex: 1,
  },
  challengeCompletedDescription: {
    fontSize: 14,
    color: '#6B7280',
    marginBottom: 12,
  },
  challengeRewards: {
    flexDirection: 'row',
    gap: 12,
  },
  challengeRewardItem: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 8,
    gap: 6,
  },
  challengeRewardText: {
    fontSize: 12,
    fontWeight: '600',
    color: '#1F2937',
  },
});
