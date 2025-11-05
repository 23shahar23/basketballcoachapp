import { View, Text, StyleSheet, ScrollView, TouchableOpacity, RefreshControl, Modal, TextInput, Alert, Platform } from 'react-native';
import { useState, useEffect } from 'react';
import { FontAwesome5 } from '@expo/vector-icons';
import { useTranslation } from 'react-i18next';
import { auth, db } from '../../config/firebase';
import { doc, getDoc, collection, query, where, getDocs, addDoc, Timestamp, deleteDoc, updateDoc } from 'firebase/firestore';
import { useRouter } from 'expo-router';
import DateTimePicker from '@react-native-community/datetimepicker';

interface TeamStats {
  totalPlayers: number;
  activePlayers: number;
  workoutsThisWeek: number;
  totalXP: number;
}

interface Challenge {
  id: string;
  title: string;
  description: string;
  goalType: 'workouts' | 'xp' | 'coach_mission';
  goalCount: number;
  goalCategory?: string;
  xpReward: number;
  startDate: Date;
  endDate: Date;
  active: boolean;
  completedBy: string[]; // player IDs who completed
  winnerLimit?: number; // optional: only first X players get reward
}

export default function CoachOverviewScreen() {
  const { t } = useTranslation();
  const router = useRouter();
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [coachData, setCoachData] = useState<any>(null);
  const [teamStats, setTeamStats] = useState<TeamStats>({
    totalPlayers: 0,
    activePlayers: 0,
    workoutsThisWeek: 0,
    totalXP: 0,
  });
  const [challenges, setChallenges] = useState<Challenge[]>([]);
  const [showChallengeModal, setShowChallengeModal] = useState(false);

  // Challenge form state
  const [challengeTitle, setChallengeTitle] = useState('');
  const [challengeDescription, setChallengeDescription] = useState('');
  const [goalType, setGoalType] = useState<'workouts' | 'xp' | 'coach_mission'>('workouts');
  const [goalCount, setGoalCount] = useState('3');
  const [xpReward, setXpReward] = useState('150');
  const [endDate, setEndDate] = useState(new Date(Date.now() + 7 * 24 * 60 * 60 * 1000)); // 1 week from now
  const [showDatePicker, setShowDatePicker] = useState(false);
  const [winnerLimit, setWinnerLimit] = useState('');
  const [hasWinnerLimit, setHasWinnerLimit] = useState(false);

  useEffect(() => {
    loadCoachData();
  }, []);

  const loadCoachData = async () => {
    try {
      const user = auth.currentUser;
      if (!user) return;

      const userDoc = await getDoc(doc(db, 'users', user.uid));
      if (userDoc.exists()) {
        const userData = userDoc.data();
        setCoachData(userData);

        // Load team statistics
        const teamId = userData.teamId || user.uid;
        await loadTeamStats(teamId);

        // Load challenges
        await loadChallenges(user.uid);
      }
    } catch (error) {
      console.error('Error loading coach data:', error);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  const loadChallenges = async (coachId: string) => {
    try {
      const challengesRef = collection(db, 'coaches', coachId, 'challenges');
      const q = query(challengesRef, where('active', '==', true));
      const querySnapshot = await getDocs(q);

      const challengesList: Challenge[] = [];
      querySnapshot.forEach((doc) => {
        const data = doc.data();
        challengesList.push({
          id: doc.id,
          title: data.title,
          description: data.description,
          goalType: data.goalType,
          goalCount: data.goalCount,
          goalCategory: data.goalCategory,
          xpReward: data.xpReward,
          startDate: data.startDate.toDate(),
          endDate: data.endDate.toDate(),
          active: data.active,
          completedBy: data.completedBy || [],
        });
      });

      // Sort by end date (soonest first)
      challengesList.sort((a, b) => a.endDate.getTime() - b.endDate.getTime());
      setChallenges(challengesList);
    } catch (error) {
      console.error('Error loading challenges:', error);
    }
  };

  const loadTeamStats = async (teamId: string) => {
    try {
      // Query all players in this team
      const playersQuery = query(
        collection(db, 'users'),
        where('role', '==', 'player'),
        where('teamId', '==', teamId)
      );

      const playersSnapshot = await getDocs(playersQuery);
      let totalXP = 0;
      let activePlayers = 0;
      let workoutsThisWeek = 0;

      const now = new Date();
      const oneWeekAgo = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);

      for (const playerDoc of playersSnapshot.docs) {
        const playerData = playerDoc.data();

        // Add XP
        totalXP += playerData.xp || 0;

        // Check if active (worked out in last 7 days)
        if (playerData.lastWorkoutDate) {
          const lastWorkout = new Date(playerData.lastWorkoutDate);
          if (lastWorkout >= oneWeekAgo) {
            activePlayers++;
          }
        }

        // Count workouts this week
        const workoutsThisWeekCount = playerData.workoutsThisWeek || 0;
        workoutsThisWeek += workoutsThisWeekCount;
      }

      setTeamStats({
        totalPlayers: playersSnapshot.size,
        activePlayers,
        workoutsThisWeek,
        totalXP,
      });
    } catch (error) {
      console.error('Error loading team stats:', error);
    }
  };

  const onRefresh = () => {
    setRefreshing(true);
    loadCoachData();
  };

  const handleCreateChallenge = async () => {
    if (!challengeTitle.trim() || !challengeDescription.trim()) {
      Alert.alert(t('common.error'), 'אנא מלא כותרת ותיאור');
      return;
    }

    const goalNum = parseInt(goalCount);
    const rewardNum = parseInt(xpReward);

    if (isNaN(goalNum) || goalNum <= 0) {
      Alert.alert(t('common.error'), 'אנא הזן מטרה תקינה');
      return;
    }

    if (isNaN(rewardNum) || rewardNum <= 0) {
      Alert.alert(t('common.error'), 'אנא הזן פרס XP תקין');
      return;
    }

    try {
      const user = auth.currentUser;
      if (!user) return;

      const challengesRef = collection(db, 'coaches', user.uid, 'challenges');

      const challengeData: any = {
        title: challengeTitle.trim(),
        description: challengeDescription.trim(),
        goalType,
        goalCount: goalType === 'coach_mission' ? 1 : goalNum,
        goalCategory: null,
        xpReward: rewardNum,
        startDate: Timestamp.now(),
        endDate: Timestamp.fromDate(endDate),
        active: true,
        completedBy: [],
        seenBy: [], // Track which players have seen this challenge
        createdAt: Timestamp.now(),
      };

      // Add winner limit if specified
      if (hasWinnerLimit && winnerLimit) {
        const limitNum = parseInt(winnerLimit);
        if (!isNaN(limitNum) && limitNum > 0) {
          challengeData.winnerLimit = limitNum;
        }
      }

      await addDoc(challengesRef, challengeData);

      // Reset form
      setChallengeTitle('');
      setChallengeDescription('');
      setGoalType('workouts');
      setGoalCount('3');
      setXpReward('150');
      setEndDate(new Date(Date.now() + 7 * 24 * 60 * 60 * 1000));
      setWinnerLimit('');
      setHasWinnerLimit(false);
      setShowChallengeModal(false);

      // Reload challenges
      await loadChallenges(user.uid);

      Alert.alert(t('common.success'), 'האתגר נוצר בהצלחה');
    } catch (error) {
      console.error('Error creating challenge:', error);
      Alert.alert(t('common.error'), 'שגיאה ביצירת האתגר');
    }
  };

  const handleDeleteChallenge = async (challengeId: string) => {
    Alert.alert(
      'מחיקת אתגר',
      'האם אתה בטוח שברצונך למחוק אתגר זה?',
      [
        { text: t('common.cancel'), style: 'cancel' },
        {
          text: t('common.delete'),
          style: 'destructive',
          onPress: async () => {
            try {
              const user = auth.currentUser;
              if (!user) return;

              await deleteDoc(doc(db, 'coaches', user.uid, 'challenges', challengeId));
              await loadChallenges(user.uid);

              Alert.alert(t('common.success'), 'האתגר נמחק בהצלחה');
            } catch (error) {
              console.error('Error deleting challenge:', error);
              Alert.alert(t('common.error'), 'שגיאה במחיקת האתגר');
            }
          },
        },
      ]
    );
  };

  if (loading) {
    return (
      <View style={styles.container}>
        <Text style={styles.loadingText}>{t('common.loading')}</Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <View style={styles.headerInfo}>
          <Text style={styles.greeting}>{t('coach.overview.welcome')}</Text>
          <Text style={styles.coachName}>{coachData?.name || 'Coach'}</Text>
          <Text style={styles.teamName}>🏀 {coachData?.teamName || 'Your Team'}</Text>
          {coachData?.phone && (
            <Text style={styles.coachDetails}>📱 {coachData.phone}</Text>
          )}
          {coachData?.age && coachData?.experience && (
            <Text style={styles.coachDetails}>
              👤 {t('coachOnboarding.age')}: {coachData.age} | {t('coachOnboarding.experience')}: {t(`coachOnboarding.${coachData.experience}`)}
            </Text>
          )}
        </View>
        <TouchableOpacity
          style={styles.profileButton}
          onPress={() => router.push('/TeamManagementScreen')}
        >
          <FontAwesome5 name="user-cog" size={32} color="#F97316" />
        </TouchableOpacity>
      </View>

      <ScrollView
        style={styles.scrollView}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor="#F97316" />
        }
      >
        {/* Team Stats Card */}
        <View style={styles.statsCard}>
          <Text style={styles.sectionTitle}>{t('coach.overview.teamStats')}</Text>

          <View style={styles.statsGrid}>
            <View style={styles.statItem}>
              <View style={[styles.statIconContainer, { backgroundColor: '#DBEAFE' }]}>
                <FontAwesome5 name="users" size={24} color="#2563EB" />
              </View>
              <Text style={styles.statValue}>{teamStats.totalPlayers}</Text>
              <Text style={styles.statLabel}>{t('coach.overview.totalPlayers')}</Text>
            </View>

            <View style={styles.statItem}>
              <View style={[styles.statIconContainer, { backgroundColor: '#D1FAE5' }]}>
                <FontAwesome5 name="chart-line" size={24} color="#10B981" />
              </View>
              <Text style={styles.statValue}>{teamStats.activePlayers}</Text>
              <Text style={styles.statLabel}>{t('coach.overview.activePlayers')}</Text>
            </View>

            <View style={styles.statItem}>
              <View style={[styles.statIconContainer, { backgroundColor: '#FEF3C7' }]}>
                <FontAwesome5 name="dumbbell" size={24} color="#F59E0B" />
              </View>
              <Text style={styles.statValue}>{teamStats.workoutsThisWeek}</Text>
              <Text style={styles.statLabel}>{t('coach.overview.workoutsThisWeek')}</Text>
            </View>

            <View style={styles.statItem}>
              <View style={[styles.statIconContainer, { backgroundColor: '#FCE7F3' }]}>
                <FontAwesome5 name="star" size={24} color="#EC4899" />
              </View>
              <Text style={styles.statValue}>{teamStats.totalXP.toLocaleString()}</Text>
              <Text style={styles.statLabel}>{t('coach.overview.totalXP')}</Text>
            </View>
          </View>
        </View>

        {/* Quick Actions */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>{t('coach.overview.quickActions')}</Text>

          <TouchableOpacity style={styles.actionButton} onPress={() => router.push('/TeamManagementScreen')}>
            <View style={styles.actionIconContainer}>
              <FontAwesome5 name="users" size={20} color="#FFFFFF" />
            </View>
            <View style={styles.actionContent}>
              <Text style={styles.actionTitle}>{t('coach.overview.createTeam')}</Text>
              <Text style={styles.actionSubtitle}>{t('coach.overview.createTeamDesc')}</Text>
            </View>
            <FontAwesome5 name="chevron-left" size={16} color="#9CA3AF" />
          </TouchableOpacity>

          <TouchableOpacity style={styles.actionButton} onPress={() => router.push('/TeamManagementScreen')}>
            <View style={[styles.actionIconContainer, { backgroundColor: '#10B981' }]}>
              <FontAwesome5 name="user-plus" size={20} color="#FFFFFF" />
            </View>
            <View style={styles.actionContent}>
              <Text style={styles.actionTitle}>{t('coach.overview.invitePlayers')}</Text>
              <Text style={styles.actionSubtitle}>{t('coach.overview.invitePlayersDesc')}</Text>
            </View>
            <FontAwesome5 name="chevron-left" size={16} color="#9CA3AF" />
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.actionButton}
            onPress={() => router.push('/(coach)/schedule')}
          >
            <View style={[styles.actionIconContainer, { backgroundColor: '#F59E0B' }]}>
              <FontAwesome5 name="calendar-plus" size={20} color="#FFFFFF" />
            </View>
            <View style={styles.actionContent}>
              <Text style={styles.actionTitle}>{t('coach.overview.addPractice')}</Text>
              <Text style={styles.actionSubtitle}>{t('coach.overview.addPracticeDesc')}</Text>
            </View>
            <FontAwesome5 name="chevron-left" size={16} color="#9CA3AF" />
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.actionButton}
            onPress={() => router.push('/(coach)/messages')}
          >
            <View style={[styles.actionIconContainer, { backgroundColor: '#8B5CF6' }]}>
              <FontAwesome5 name="comment-alt" size={20} color="#FFFFFF" />
            </View>
            <View style={styles.actionContent}>
              <Text style={styles.actionTitle}>{t('coach.overview.sendMessage')}</Text>
              <Text style={styles.actionSubtitle}>{t('coach.overview.sendMessageDesc')}</Text>
            </View>
            <FontAwesome5 name="chevron-left" size={16} color="#9CA3AF" />
          </TouchableOpacity>
        </View>

        {/* Weekly Challenges */}
        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitle}>אתגרים שבועיים</Text>
            <TouchableOpacity
              style={styles.createChallengeButton}
              onPress={() => setShowChallengeModal(true)}
            >
              <FontAwesome5 name="plus" size={16} color="#FFFFFF" />
              <Text style={styles.createChallengeButtonText}>אתגר חדש</Text>
            </TouchableOpacity>
          </View>

          {challenges.length === 0 ? (
            <View style={styles.emptyState}>
              <FontAwesome5 name="trophy" size={48} color="#D1D5DB" />
              <Text style={styles.emptyStateText}>אין אתגרים פעילים</Text>
              <Text style={styles.emptyStateSubtext}>צור אתגר שבועי כדי להגביר את מעורבות השחקנים</Text>
            </View>
          ) : (
            <View style={styles.challengesList}>
              {challenges.map((challenge) => (
                <View key={challenge.id} style={styles.challengeCard}>
                  <View style={styles.challengeHeader}>
                    <View style={styles.challengeIcon}>
                      <FontAwesome5 name="trophy" size={24} color="#F59E0B" />
                    </View>
                    <View style={styles.challengeInfo}>
                      <Text style={styles.challengeTitle}>{challenge.title}</Text>
                      <Text style={styles.challengeDescription}>{challenge.description}</Text>
                    </View>
                    <TouchableOpacity
                      style={styles.deleteIconButton}
                      onPress={() => handleDeleteChallenge(challenge.id)}
                    >
                      <FontAwesome5 name="trash" size={16} color="#EF4444" />
                    </TouchableOpacity>
                  </View>

                  <View style={styles.challengeMeta}>
                    <View style={styles.challengeMetaItem}>
                      <FontAwesome5 name="bullseye" size={14} color="#6B7280" />
                      <Text style={styles.challengeMetaText}>
                        {challenge.goalType === 'workouts' && `${challenge.goalCount} אימונים`}
                        {challenge.goalType === 'xp' && `${challenge.goalCount} XP`}
                        {challenge.goalType === 'coach_mission' && 'משימת מאמן'}
                      </Text>
                    </View>
                    <View style={styles.challengeMetaItem}>
                      <FontAwesome5 name="star" size={14} color="#F59E0B" />
                      <Text style={styles.challengeMetaText}>+{challenge.xpReward} XP</Text>
                    </View>
                    <View style={styles.challengeMetaItem}>
                      <FontAwesome5 name="calendar" size={14} color="#6B7280" />
                      <Text style={styles.challengeMetaText}>
                        עד {challenge.endDate.toLocaleDateString('he-IL', { day: 'numeric', month: 'short' })}
                      </Text>
                    </View>
                    {challenge.winnerLimit && (
                      <View style={styles.challengeMetaItem}>
                        <FontAwesome5 name="medal" size={14} color="#F59E0B" />
                        <Text style={styles.challengeMetaText}>
                          {challenge.winnerLimit === 1 ? 'הראשון בלבד' : `${challenge.winnerLimit} הראשונים`}
                        </Text>
                      </View>
                    )}
                  </View>

                  <View style={styles.challengeProgress}>
                    <Text style={styles.challengeProgressText}>
                      {challenge.completedBy.length}/{teamStats.totalPlayers} שחקנים השלימו
                    </Text>
                    <View style={styles.progressBar}>
                      <View
                        style={[
                          styles.progressBarFill,
                          {
                            width: `${teamStats.totalPlayers > 0 ? (challenge.completedBy.length / teamStats.totalPlayers) * 100 : 0}%`,
                          },
                        ]}
                      />
                    </View>
                  </View>
                </View>
              ))}
            </View>
          )}
        </View>
      </ScrollView>

      {/* Create Challenge Modal */}
      <Modal
        visible={showChallengeModal}
        animationType="slide"
        transparent={true}
        onRequestClose={() => setShowChallengeModal(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>אתגר שבועי חדש</Text>
              <TouchableOpacity onPress={() => setShowChallengeModal(false)}>
                <FontAwesome5 name="times" size={24} color="#6B7280" />
              </TouchableOpacity>
            </View>

            <ScrollView style={styles.modalScroll} showsVerticalScrollIndicator={false}>
              {/* Title */}
              <View style={styles.inputGroup}>
                <Text style={styles.inputLabel}>כותרת *</Text>
                <TextInput
                  style={styles.input}
                  value={challengeTitle}
                  onChangeText={setChallengeTitle}
                  placeholder="לדוגמה: אתגר הקליעה השבועי"
                  placeholderTextColor="#9CA3AF"
                />
              </View>

              {/* Description */}
              <View style={styles.inputGroup}>
                <Text style={styles.inputLabel}>תיאור *</Text>
                <TextInput
                  style={[styles.input, styles.textArea]}
                  value={challengeDescription}
                  onChangeText={setChallengeDescription}
                  placeholder="השלימו 3 אימוני קליעה השבוע"
                  placeholderTextColor="#9CA3AF"
                  multiline
                  numberOfLines={3}
                  textAlignVertical="top"
                />
              </View>

              {/* Goal Type */}
              <View style={styles.inputGroup}>
                <Text style={styles.inputLabel}>סוג אתגר</Text>
                <View style={styles.optionsGrid}>
                  <TouchableOpacity
                    style={[
                      styles.optionButton,
                      goalType === 'workouts' && styles.optionButtonSelected,
                    ]}
                    onPress={() => setGoalType('workouts')}
                  >
                    <FontAwesome5
                      name="dumbbell"
                      size={16}
                      color={goalType === 'workouts' ? '#FFFFFF' : '#6B7280'}
                    />
                    <Text
                      style={[
                        styles.optionButtonText,
                        goalType === 'workouts' && styles.optionButtonTextSelected,
                      ]}
                    >
                      אימונים
                    </Text>
                  </TouchableOpacity>
                  <TouchableOpacity
                    style={[
                      styles.optionButton,
                      goalType === 'xp' && styles.optionButtonSelected,
                    ]}
                    onPress={() => setGoalType('xp')}
                  >
                    <FontAwesome5
                      name="star"
                      size={16}
                      color={goalType === 'xp' ? '#FFFFFF' : '#6B7280'}
                    />
                    <Text
                      style={[
                        styles.optionButtonText,
                        goalType === 'xp' && styles.optionButtonTextSelected,
                      ]}
                    >
                      XP
                    </Text>
                  </TouchableOpacity>
                  <TouchableOpacity
                    style={[
                      styles.optionButton,
                      goalType === 'coach_mission' && styles.optionButtonSelected,
                    ]}
                    onPress={() => setGoalType('coach_mission')}
                  >
                    <FontAwesome5
                      name="clipboard-list"
                      size={16}
                      color={goalType === 'coach_mission' ? '#FFFFFF' : '#6B7280'}
                    />
                    <Text
                      style={[
                        styles.optionButtonText,
                        goalType === 'coach_mission' && styles.optionButtonTextSelected,
                      ]}
                    >
                      משימת מאמן
                    </Text>
                  </TouchableOpacity>
                </View>
                <Text style={styles.helpText}>
                  {goalType === 'workouts' && 'שחקנים צריכים להשלים מספר אימונים'}
                  {goalType === 'xp' && 'שחקנים צריכים לצבור כמות XP'}
                  {goalType === 'coach_mission' && 'משימה מותאמת אישית - שחקנים מדווחים לך כשמסיימים'}
                </Text>
              </View>

              {/* Goal Count */}
              {goalType !== 'coach_mission' && (
                <View style={styles.inputGroup}>
                  <Text style={styles.inputLabel}>מספר {goalType === 'workouts' ? 'אימונים' : 'XP'} *</Text>
                  <TextInput
                    style={styles.input}
                    value={goalCount}
                    onChangeText={setGoalCount}
                    placeholder="3"
                    keyboardType="number-pad"
                    placeholderTextColor="#9CA3AF"
                  />
                </View>
              )}

              {/* Winner Limit Toggle */}
              <View style={styles.inputGroup}>
                <TouchableOpacity
                  style={styles.toggleRow}
                  onPress={() => setHasWinnerLimit(!hasWinnerLimit)}
                >
                  <View style={[styles.checkbox, hasWinnerLimit && styles.checkboxChecked]}>
                    {hasWinnerLimit && <FontAwesome5 name="check" size={12} color="#FFFFFF" />}
                  </View>
                  <View style={styles.toggleTextContainer}>
                    <Text style={styles.toggleLabel}>הגבל מספר זוכים</Text>
                    <Text style={styles.toggleHelpText}>רק X השחקנים הראשונים יקבלו פרס</Text>
                  </View>
                </TouchableOpacity>

                {hasWinnerLimit && (
                  <View style={styles.limitInputContainer}>
                    <TextInput
                      style={styles.limitInput}
                      value={winnerLimit}
                      onChangeText={setWinnerLimit}
                      placeholder="מספר זוכים (לדוגמה: 1, 3, 5)"
                      keyboardType="number-pad"
                      placeholderTextColor="#9CA3AF"
                    />
                    <Text style={styles.limitExample}>
                      דוגמאות: 1 = הראשון בלבד | 3 = 3 הראשונים | 5 = 5 הראשונים
                    </Text>
                  </View>
                )}
              </View>

              {/* XP Reward */}
              <View style={styles.inputGroup}>
                <Text style={styles.inputLabel}>פרס XP *</Text>
                <TextInput
                  style={styles.input}
                  value={xpReward}
                  onChangeText={setXpReward}
                  placeholder="150"
                  keyboardType="number-pad"
                  placeholderTextColor="#9CA3AF"
                />
              </View>

              {/* End Date */}
              <View style={styles.inputGroup}>
                <Text style={styles.inputLabel}>תאריך סיום *</Text>
                <TouchableOpacity
                  style={styles.input}
                  onPress={() => setShowDatePicker(true)}
                >
                  <Text style={styles.inputText}>
                    {endDate.toLocaleDateString('he-IL')}
                  </Text>
                </TouchableOpacity>
                {showDatePicker && (
                  <DateTimePicker
                    value={endDate}
                    mode="date"
                    display="default"
                    onChange={(event, selectedDate) => {
                      setShowDatePicker(Platform.OS === 'ios');
                      if (selectedDate) {
                        setEndDate(selectedDate);
                      }
                    }}
                  />
                )}
              </View>

              {/* Buttons */}
              <View style={styles.modalButtons}>
                <TouchableOpacity
                  style={[styles.modalButton, styles.cancelButton]}
                  onPress={() => setShowChallengeModal(false)}
                >
                  <Text style={styles.cancelButtonText}>ביטול</Text>
                </TouchableOpacity>
                <TouchableOpacity
                  style={[styles.modalButton, styles.saveButton]}
                  onPress={handleCreateChallenge}
                >
                  <Text style={styles.saveButtonText}>צור אתגר</Text>
                </TouchableOpacity>
              </View>
            </ScrollView>
          </View>
        </View>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F9FAFB',
  },
  header: {
    backgroundColor: '#FFFFFF',
    padding: 20,
    paddingTop: 60,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    borderBottomWidth: 1,
    borderBottomColor: '#E5E7EB',
  },
  headerInfo: {
    flex: 1,
  },
  greeting: {
    fontSize: 14,
    color: '#6B7280',
  },
  coachName: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#1F2937',
    marginTop: 4,
  },
  teamName: {
    fontSize: 16,
    color: '#F97316',
    marginTop: 4,
    fontWeight: '600',
  },
  coachDetails: {
    fontSize: 13,
    color: '#6B7280',
    marginTop: 6,
  },
  profileButton: {
    width: 48,
    height: 48,
    justifyContent: 'center',
    alignItems: 'center',
  },
  scrollView: {
    flex: 1,
  },
  statsCard: {
    backgroundColor: '#FFFFFF',
    margin: 16,
    padding: 20,
    borderRadius: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 3,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#1F2937',
    marginBottom: 16,
  },
  statsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 12,
  },
  statItem: {
    flex: 1,
    minWidth: '45%',
    alignItems: 'center',
    padding: 16,
    backgroundColor: '#F9FAFB',
    borderRadius: 12,
  },
  statIconContainer: {
    width: 56,
    height: 56,
    borderRadius: 28,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 12,
  },
  statValue: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#1F2937',
    marginBottom: 4,
  },
  statLabel: {
    fontSize: 12,
    color: '#6B7280',
    textAlign: 'center',
  },
  section: {
    backgroundColor: '#FFFFFF',
    marginHorizontal: 16,
    marginBottom: 16,
    padding: 20,
    borderRadius: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 3,
  },
  actionButton: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#F3F4F6',
  },
  actionIconContainer: {
    width: 48,
    height: 48,
    borderRadius: 12,
    backgroundColor: '#F97316',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 16,
  },
  actionContent: {
    flex: 1,
  },
  actionTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#1F2937',
    marginBottom: 4,
  },
  actionSubtitle: {
    fontSize: 13,
    color: '#6B7280',
  },
  emptyState: {
    alignItems: 'center',
    paddingVertical: 40,
  },
  emptyStateText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#6B7280',
    marginTop: 16,
  },
  emptyStateSubtext: {
    fontSize: 14,
    color: '#9CA3AF',
    marginTop: 8,
    textAlign: 'center',
  },
  loadingText: {
    textAlign: 'center',
    marginTop: 100,
    fontSize: 16,
    color: '#6B7280',
  },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
  },
  createChallengeButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#F97316',
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 8,
    gap: 6,
  },
  createChallengeButtonText: {
    color: '#FFFFFF',
    fontSize: 14,
    fontWeight: '600',
  },
  challengesList: {
    gap: 12,
  },
  challengeCard: {
    backgroundColor: '#F9FAFB',
    borderRadius: 12,
    padding: 16,
    borderLeftWidth: 4,
    borderLeftColor: '#F59E0B',
  },
  challengeHeader: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    marginBottom: 12,
    gap: 12,
  },
  challengeIcon: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: '#FEF3C7',
    justifyContent: 'center',
    alignItems: 'center',
  },
  challengeInfo: {
    flex: 1,
  },
  challengeTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#1F2937',
    marginBottom: 4,
  },
  challengeDescription: {
    fontSize: 14,
    color: '#6B7280',
    lineHeight: 20,
  },
  deleteIconButton: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: '#FEE2E2',
    justifyContent: 'center',
    alignItems: 'center',
  },
  challengeMeta: {
    flexDirection: 'row',
    gap: 16,
    marginBottom: 12,
    flexWrap: 'wrap',
  },
  challengeMetaItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  challengeMetaText: {
    fontSize: 13,
    color: '#6B7280',
    fontWeight: '500',
  },
  challengeProgress: {
    marginTop: 8,
  },
  challengeProgressText: {
    fontSize: 13,
    color: '#6B7280',
    marginBottom: 6,
  },
  progressBar: {
    height: 8,
    backgroundColor: '#E5E7EB',
    borderRadius: 4,
    overflow: 'hidden',
  },
  progressBarFill: {
    height: '100%',
    backgroundColor: '#10B981',
    borderRadius: 4,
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
    maxHeight: '85%',
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 20,
    borderBottomWidth: 1,
    borderBottomColor: '#E5E7EB',
  },
  modalTitle: {
    fontSize: 22,
    fontWeight: 'bold',
    color: '#1F2937',
  },
  modalScroll: {
    padding: 20,
  },
  inputGroup: {
    marginBottom: 20,
  },
  inputLabel: {
    fontSize: 15,
    fontWeight: '600',
    color: '#1F2937',
    marginBottom: 8,
  },
  input: {
    backgroundColor: '#F9FAFB',
    borderWidth: 1,
    borderColor: '#E5E7EB',
    borderRadius: 12,
    padding: 14,
    fontSize: 15,
    color: '#1F2937',
  },
  inputText: {
    fontSize: 15,
    color: '#1F2937',
  },
  textArea: {
    height: 100,
    paddingTop: 14,
  },
  optionsRow: {
    flexDirection: 'row',
    gap: 12,
  },
  optionsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 10,
  },
  optionButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#F3F4F6',
    paddingVertical: 12,
    paddingHorizontal: 16,
    borderRadius: 10,
    gap: 8,
    borderWidth: 2,
    borderColor: 'transparent',
    minWidth: '30%',
  },
  optionButtonSelected: {
    backgroundColor: '#F97316',
    borderColor: '#F97316',
  },
  optionButtonText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#6B7280',
  },
  optionButtonTextSelected: {
    color: '#FFFFFF',
  },
  modalButtons: {
    flexDirection: 'row',
    gap: 12,
    marginTop: 10,
    marginBottom: 20,
  },
  modalButton: {
    flex: 1,
    paddingVertical: 14,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  cancelButton: {
    backgroundColor: '#F3F4F6',
  },
  cancelButtonText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#6B7280',
  },
  saveButton: {
    backgroundColor: '#F97316',
  },
  saveButtonText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#FFFFFF',
  },
  helpText: {
    fontSize: 13,
    color: '#6B7280',
    marginTop: 8,
    fontStyle: 'italic',
  },
  toggleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    marginBottom: 12,
  },
  checkbox: {
    width: 24,
    height: 24,
    borderRadius: 6,
    borderWidth: 2,
    borderColor: '#D1D5DB',
    backgroundColor: '#FFFFFF',
    justifyContent: 'center',
    alignItems: 'center',
  },
  checkboxChecked: {
    backgroundColor: '#F97316',
    borderColor: '#F97316',
  },
  toggleTextContainer: {
    flex: 1,
  },
  toggleLabel: {
    fontSize: 15,
    fontWeight: '600',
    color: '#1F2937',
    marginBottom: 2,
  },
  toggleHelpText: {
    fontSize: 13,
    color: '#6B7280',
  },
  limitInputContainer: {
    marginTop: 8,
  },
  limitInput: {
    backgroundColor: '#F9FAFB',
    borderWidth: 1,
    borderColor: '#E5E7EB',
    borderRadius: 12,
    padding: 14,
    fontSize: 15,
    color: '#1F2937',
  },
  limitExample: {
    fontSize: 12,
    color: '#6B7280',
    marginTop: 6,
    fontStyle: 'italic',
  },
});
