import { useRouter } from 'expo-router';
import { onAuthStateChanged } from 'firebase/auth';
import { doc, getDoc, setDoc, collection, getDocs } from 'firebase/firestore';
import { useEffect, useState, useCallback } from 'react';
import { useFocusEffect } from '@react-navigation/native';
import { Alert, ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { FontAwesome5, Ionicons, MaterialCommunityIcons } from '@expo/vector-icons';
import { useTranslation } from 'react-i18next';
import { auth, db } from '../config/firebase';
import { getLevelProgress, getXPForLevel, awardXP } from '../utils/gamification';
import { useTheme } from '../contexts/ThemeContext';

const defaultWeeklyTasks = [
  {
    day: 'ראשון',
    dayNumber: 0,
    tasks: [
      { id: 1, name: 'כדרור בסיסי - 20 דקות', completed: false, xp: 50, category: 'dribbling', workoutId: '2' },
      { id: 2, name: '50 זריקות חופשיות', completed: false, xp: 40, category: 'shooting', workoutId: '1' },
    ]
  },
  {
    day: 'שני',
    dayNumber: 1,
    tasks: [
      { id: 3, name: 'תרגילי זריזות - 20 דקות', completed: false, xp: 50, category: 'conditioning', workoutId: '6' },
      { id: 4, name: 'הגנה אישית', completed: false, xp: 60, category: 'defense', workoutId: '3' },
    ]
  },
  {
    day: 'שלישי',
    dayNumber: 2,
    tasks: [
      { id: 5, name: 'יום מנוחה - התאוששות', completed: false, isRest: true, xp: 0, category: 'rest' },
    ]
  },
  {
    day: 'רביעי',
    dayNumber: 3,
    tasks: [
      { id: 6, name: 'מהלכי תקיפה', completed: false, xp: 75, category: 'offense', workoutId: '5' },
      { id: 7, name: '100 זריקות מהקשת', completed: false, xp: 60, category: 'shooting', workoutId: '4' },
    ]
  },
  {
    day: 'חמישי',
    dayNumber: 4,
    tasks: [
      { id: 8, name: 'כדרור מתקדם', completed: false, xp: 75, category: 'dribbling', workoutId: '7' },
      { id: 9, name: 'זריקות חופשיות - טכניקה', completed: false, xp: 50, category: 'shooting', workoutId: '1' },
    ]
  },
  {
    day: 'שישי',
    dayNumber: 5,
    tasks: [
      { id: 10, name: 'אימון משולב', completed: false, xp: 100, category: 'conditioning', workoutId: '8' },
    ]
  },
  {
    day: 'שבת',
    dayNumber: 6,
    tasks: [
      { id: 11, name: 'יום מנוחה', completed: false, isRest: true, xp: 0, category: 'rest' },
    ]
  },
];

export default function WeeklyBoardScreen() {
  const { t } = useTranslation();
  const router = useRouter();
  const { theme } = useTheme();
  const [tasks, setTasks] = useState(defaultWeeklyTasks);
  const [totalXP, setTotalXP] = useState(0);
  const [level, setLevel] = useState(1);
  const [currentLevelXP, setCurrentLevelXP] = useState(0);
  const [loading, setLoading] = useState(true);
  const [currentUser, setCurrentUser] = useState<any>(null);
  const [currentStreak, setCurrentStreak] = useState(0);
  const [bestStreak, setBestStreak] = useState(0);
  const [lastCompletedDate, setLastCompletedDate] = useState<string | null>(null);
  const [today] = useState(new Date().getDay());

  const DAY_NAMES = [
    t('weeklyBoard.days.sunday'),
    t('weeklyBoard.days.monday'),
    t('weeklyBoard.days.tuesday'),
    t('weeklyBoard.days.wednesday'),
    t('weeklyBoard.days.thursday'),
    t('weeklyBoard.days.friday'),
    t('weeklyBoard.days.saturday'),
  ];

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (user) => {
      if (user) {
        setCurrentUser(user);
      } else {
        setLoading(false);
      }
    });

    return () => unsubscribe();
  }, []);

  useFocusEffect(
    useCallback(() => {
      if (currentUser) {
        loadData(currentUser);
      }
    }, [currentUser])
  );

  const loadData = async (user: any) => {
    try {
      const tasksRef = doc(db, 'users', user.uid, 'weekly', 'tasks');
      const tasksSnap = await getDoc(tasksRef);

      let loadedTasks = defaultWeeklyTasks;
      let needsReset = false;

      if (tasksSnap.exists()) {
        const tasksData = tasksSnap.data();
        loadedTasks = tasksData.tasks || defaultWeeklyTasks;

        // Check if weekly reset is needed (Sunday = 0)
        const lastUpdated = tasksData.lastUpdated ? new Date(tasksData.lastUpdated) : new Date(0);
        const now = new Date();

        // Get the start of this week (last Sunday at 00:00)
        const startOfThisWeek = new Date(now);
        startOfThisWeek.setDate(now.getDate() - now.getDay());
        startOfThisWeek.setHours(0, 0, 0, 0);

        // If last update was before this week started, reset tasks
        if (lastUpdated < startOfThisWeek) {
          console.log('🔄 New week detected! Resetting weekly tasks...');
          needsReset = true;

          // Reset all manual tasks (tasks without workoutId)
          loadedTasks = loadedTasks.map((day: any) => ({
            ...day,
            tasks: day.tasks.map((task: any) => {
              // Only reset manual tasks, not workout tasks (they sync separately)
              if (!task.workoutId) {
                return { ...task, completed: false };
              }
              return { ...task, completed: false }; // Reset workout tasks too for new week
            }),
          }));
        }
      }

      // Sync completed workouts with tasks
      const workoutsRef = collection(db, 'users', user.uid, 'workouts');
      const workoutsSnap = await getDocs(workoutsRef);

      const completedWorkoutIds = new Set<string>();
      workoutsSnap.forEach((workoutDoc) => {
        const workoutData = workoutDoc.data();
        if (workoutData.workoutId) {
          completedWorkoutIds.add(workoutData.workoutId);
        }
      });

      // Mark tasks as completed if their workoutId exists in completed workouts
      const updatedTasks = loadedTasks.map((day: any) => ({
        ...day,
        tasks: day.tasks.map((task: any) => {
          if (task.workoutId && completedWorkoutIds.has(task.workoutId)) {
            return { ...task, completed: true };
          }
          return task;
        }),
      }));

      setTasks(updatedTasks);

      // Save the updated tasks back to Firestore if they changed OR if reset was needed
      const tasksChanged = JSON.stringify(loadedTasks) !== JSON.stringify(updatedTasks);
      if (tasksChanged || needsReset) {
        const existingWeekResetDate = tasksSnap.exists() ? tasksSnap.data().weekResetDate || null : null;
        await setDoc(tasksRef, {
          tasks: updatedTasks,
          lastUpdated: new Date().toISOString(),
          weekResetDate: needsReset ? new Date().toISOString() : existingWeekResetDate
        });

        if (needsReset) {
          console.log('✅ Weekly tasks have been reset for the new week!');
        }
      }

      const statsRef = doc(db, 'users', user.uid, 'gamification', 'stats');
      const statsSnap = await getDoc(statsRef);

      if (statsSnap.exists()) {
        const statsData = statsSnap.data();
        setTotalXP(statsData.xp || 0);
        setLevel(statsData.level || 1);
        setCurrentLevelXP(statsData.currentLevelXP || 0);
        setCurrentStreak(statsData.currentStreak || 0);
        setBestStreak(statsData.longestStreak || 0);
        setLastCompletedDate(statsData.lastWorkoutDate || null);
      }
    } catch (error) {
      console.error('Error loading data:', error);
    } finally {
      setLoading(false);
    }
  };

  const saveTasks = async (user: any, newTasks: any) => {
    try {
      const tasksRef = doc(db, 'users', user.uid, 'weekly', 'tasks');
      await setDoc(tasksRef, {
        tasks: newTasks,
        lastUpdated: new Date().toISOString()
      });
    } catch (error) {
      console.error('Error saving tasks:', error);
    }
  };

  const updateStreakStats = async (user: any, streak: number, best: number, lastDate: string | null) => {
    try {
      const statsRef = doc(db, 'users', user.uid, 'gamification', 'stats');
      await setDoc(statsRef, {
        currentStreak: streak,
        longestStreak: best,
        lastWorkoutDate: lastDate,
      }, { merge: true });
    } catch (error) {
      console.error('Error updating streak stats:', error);
    }
  };

  const checkAndUpdateStreak = (newTasks: any, taskCompleted: boolean) => {
    const todayStr = new Date().toDateString();

    const hasTodayTask = newTasks.some((day: any) =>
      day.tasks.some((task: any) => task.completed && !(task as any).isRest)
    );

    if (!hasTodayTask || !taskCompleted) {
      return { streak: currentStreak, best: bestStreak, lastDate: lastCompletedDate };
    }

    if (lastCompletedDate === todayStr) {
      return { streak: currentStreak, best: bestStreak, lastDate: todayStr };
    }

    const yesterday = new Date();
    yesterday.setDate(yesterday.getDate() - 1);
    const yesterdayStr = yesterday.toDateString();

    let newStreak = currentStreak;

    if (lastCompletedDate === yesterdayStr || !lastCompletedDate) {
      newStreak = currentStreak + 1;
    } else {
      newStreak = 1;
    }

    const newBest = Math.max(newStreak, bestStreak);

    return { streak: newStreak, best: newBest, lastDate: todayStr };
  };

  const toggleTask = async (dayIndex: number, taskIndex: number) => {
    const newTasks = JSON.parse(JSON.stringify(tasks));
    const task = newTasks[dayIndex].tasks[taskIndex];

    // If task has a workout ID (video/practice task)
    if (task.workoutId) {
      if (!task.completed) {
        // Not completed yet - navigate to workout screen to complete it
        router.push(`/WorkoutPlayerScreen?id=${task.workoutId}`);
        return;
      } else {
        // Already completed - navigate to workout screen (will show "already completed")
        router.push(`/WorkoutPlayerScreen?id=${task.workoutId}`);
        return;
      }
    }

    if (!currentUser) {
      Alert.alert(t('common.error'), 'User not logged in');
      return;
    }

    // For manual tasks (no workoutId) - allow toggling
    const wasCompleted = task.completed;
    task.completed = !task.completed;
    const taskIsNowCompleted = task.completed;

    try {
      // Update task completion status
      setTasks(newTasks);
      await saveTasks(currentUser, newTasks);

      // Award or handle XP for manual tasks
      if (taskIsNowCompleted && task.xp > 0) {
        // Award XP using centralized system
        await awardXP(currentUser.uid, task.xp, 'manual_task_completion');
      } else if (!taskIsNowCompleted && task.xp > 0) {
        // Uncompleting a task - we need to reload to avoid inconsistency
        // Note: The centralized system doesn't support XP removal
        // So we just warn the user
        Alert.alert(
          t('weeklyBoard.warning'),
          'שים לב: ביטול משימה לא מקטין את הנקודות שכבר הרווחת'
        );
      }

      // Update streak
      const streakData = checkAndUpdateStreak(newTasks, taskIsNowCompleted);
      setCurrentStreak(streakData.streak);
      setBestStreak(streakData.best);
      setLastCompletedDate(streakData.lastDate);
      await updateStreakStats(currentUser, streakData.streak, streakData.best, streakData.lastDate);

      // Reload stats from Firebase to get accurate level/XP
      const statsRef = doc(db, 'users', currentUser.uid, 'gamification', 'stats');
      const statsSnap = await getDoc(statsRef);
      if (statsSnap.exists()) {
        const statsData = statsSnap.data();
        setTotalXP(statsData.xp || 0);
        setLevel(statsData.level || 1);
        setCurrentLevelXP(statsData.currentLevelXP || 0);
      }

      // Show streak achievements
      if (taskIsNowCompleted && streakData.streak > currentStreak) {
        if (streakData.streak % 7 === 0) {
          Alert.alert(t('weeklyBoard.streak.amazing'), `${streakData.streak} ${t('weeklyBoard.streak.continue')}`);
        } else if (streakData.streak === 1) {
          Alert.alert(t('weeklyBoard.streak.started'), t('weeklyBoard.streak.newStreak'));
        }
      }
    } catch (error) {
      console.error('Error toggling task:', error);
      // Revert the task status on error
      task.completed = wasCompleted;
      setTasks(tasks);
      Alert.alert(t('common.error'), t('weeklyBoard.errors.save'));
    }
  };

  const calculateProgress = () => {
    const totalTasks = tasks.reduce((sum, day) => sum + day.tasks.length, 0);
    const completedTasks = tasks.reduce(
      (sum, day) => sum + day.tasks.filter(t => t.completed).length,
      0
    );
    return totalTasks > 0 ? Math.round((completedTasks / totalTasks) * 100) : 0;
  };

  const getCategoryIcon = (category: string): { icon: string; library?: string } => {
    switch (category) {
      case 'shooting': return { icon: 'basketball-ball' };
      case 'dribbling': return { icon: 'hand-paper' };
      case 'defense': return { icon: 'shield-alt' };
      case 'offense': return { icon: 'sword', library: 'MaterialCommunityIcons' };
      case 'conditioning': return { icon: 'heartbeat' };
      case 'rest': return { icon: 'couch' };
      default: return { icon: 'dumbbell' };
    }
  };

  const getCategoryColor = (category: string) => {
    switch (category) {
      case 'shooting': return '#EF4444';
      case 'dribbling': return '#F59E0B';
      case 'defense': return '#3B82F6';
      case 'offense': return '#8B5CF6';
      case 'conditioning': return '#10B981';
      case 'rest': return '#9CA3AF';
      default: return '#F97316';
    }
  };

  if (loading) {
    return (
      <View style={styles.loadingContainer}>
        <Text style={styles.loadingText}>{t('weeklyBoard.loading')}</Text>
      </View>
    );
  }

  const progress = calculateProgress();

  const todayTasks = tasks[today]?.tasks || [];
  const todayCompleted = todayTasks.filter(t => t.completed).length;
  const todayTotal = todayTasks.length;

  return (
    <View style={[styles.container, { backgroundColor: theme.background }]}>
      {/* Header */}
      <View style={[styles.header, { backgroundColor: theme.headerBackground }]}>
        <TouchableOpacity style={styles.backButton} onPress={() => router.back()}>
          <Ionicons name="arrow-forward" size={24} color={theme.headerText} />
        </TouchableOpacity>
        <Text style={[styles.headerTitle, { color: theme.headerText }]}>{t('weeklyBoard.title')}</Text>
        <View style={styles.headerSpacer} />
      </View>

      <ScrollView style={styles.scrollView} contentContainerStyle={styles.scrollContent}>
        {/* Weekly Summary */}
        <View style={styles.summaryCard}>
          <View style={styles.summaryRow}>
            <View style={styles.summaryItem}>
              <View style={[styles.summaryIcon, { backgroundColor: '#FFF7ED' }]}>
                <FontAwesome5 name="star" size={20} color={theme.primary} />
              </View>
              <Text style={styles.summaryValue}>Level {level}</Text>
              <Text style={styles.summaryLabel}>{currentLevelXP}/{getXPForLevel(level)} XP</Text>
            </View>

            <View style={styles.summaryItem}>
              <View style={[styles.summaryIcon, { backgroundColor: '#FFF7ED' }]}>
                <FontAwesome5 name="fire" size={20} color={theme.primary} />
              </View>
              <Text style={styles.summaryValue}>{currentStreak}</Text>
              <Text style={styles.summaryLabel}>{t('weeklyBoard.streakDays')}</Text>
            </View>

            <View style={styles.summaryItem}>
              <View style={[styles.summaryIcon, { backgroundColor: '#F0FDF4' }]}>
                <FontAwesome5 name="check-circle" size={20} color="#10B981" />
              </View>
              <Text style={styles.summaryValue}>{progress}%</Text>
              <Text style={styles.summaryLabel}>{t('weeklyBoard.thisWeek')}</Text>
            </View>
          </View>

          {/* Weekly Progress Bar */}
          <View style={styles.weeklyProgressBar}>
            <View style={[styles.weeklyProgressFill, { width: `${progress}%` }]} />
          </View>
        </View>

        {/* Today's Tasks Highlight */}
        {todayTotal > 0 && (
          <View style={styles.todayCard}>
            <View style={styles.todayHeader}>
              <View style={styles.todayTitleRow}>
                <FontAwesome5 name="calendar-day" size={20} color={theme.primary} />
                <Text style={styles.todayTitle}>{t('weeklyBoard.todayWorkouts')} ({DAY_NAMES[today]})</Text>
              </View>
              <View style={styles.todayProgress}>
                <Text style={styles.todayProgressText}>
                  {todayCompleted}/{todayTotal}
                </Text>
              </View>
            </View>

            {todayTasks.map((task, taskIndex) => (
              <TouchableOpacity
                key={task.id}
                style={[
                  styles.todayTask,
                  task.completed && styles.todayTaskCompleted,
                  (task as any).isRest && styles.restTask,
                ]}
                onPress={() => toggleTask(today, taskIndex)}
              >
                <View
                  style={[
                    styles.taskCategoryIcon,
                    { backgroundColor: getCategoryColor((task as any).category) + '20' },
                  ]}
                >
                  {getCategoryIcon((task as any).category).library === 'MaterialCommunityIcons' ? (
                    <MaterialCommunityIcons
                      name={getCategoryIcon((task as any).category).icon as any}
                      size={16}
                      color={getCategoryColor((task as any).category)}
                    />
                  ) : (
                    <FontAwesome5
                      name={getCategoryIcon((task as any).category).icon}
                      size={16}
                      color={getCategoryColor((task as any).category)}
                    />
                  )}
                </View>

                <View style={styles.todayTaskContent}>
                  <Text
                    style={[
                      styles.todayTaskText,
                      task.completed && styles.todayTaskTextCompleted,
                    ]}
                  >
                    {task.name}
                  </Text>
                  {task.xp > 0 && (
                    <View style={styles.taskXPBadge}>
                      <FontAwesome5 name="star" size={10} color={theme.primary} />
                      <Text style={styles.taskXP}>+{task.xp} XP</Text>
                    </View>
                  )}
                </View>

                {task.completed ? (
                  <FontAwesome5 name="check-circle" size={24} color="#10B981" />
                ) : (task as any).workoutId ? (
                  <FontAwesome5 name="play-circle" size={24} color={theme.primary} />
                ) : (
                  <FontAwesome5 name="circle" size={24} color="#D1D5DB" />
                )}
              </TouchableOpacity>
            ))}
          </View>
        )}

        {/* Full Week View */}
        <View style={styles.sectionHeader}>
          <FontAwesome5 name="calendar-week" size={18} color={theme.primary} />
          <Text style={styles.sectionTitle}>{t('weeklyBoard.fullWeek')}</Text>
        </View>

        {tasks.map((dayData, dayIndex) => {
          const isToday = dayIndex === today;
          const dayCompleted = dayData.tasks.every(t => t.completed);

          return (
            <View
              key={dayIndex}
              style={[
                styles.dayCard,
                isToday && styles.dayCardToday,
              ]}
            >
              <View style={styles.dayHeader}>
                <View style={styles.dayTitleRow}>
                  <Text style={[styles.dayTitle, isToday && styles.dayTitleToday]}>
                    {dayData.day}
                  </Text>
                  {isToday && (
                    <View style={styles.todayBadge}>
                      <Text style={styles.todayBadgeText}>{t('weeklyBoard.today')}</Text>
                    </View>
                  )}
                  {dayCompleted && !isToday && (
                    <FontAwesome5 name="check-circle" size={16} color="#10B981" />
                  )}
                </View>
                <Text style={styles.dayTaskCount}>
                  {dayData.tasks.filter(t => t.completed).length}/{dayData.tasks.length}
                </Text>
              </View>

              {dayData.tasks.map((task, taskIndex) => (
                <TouchableOpacity
                  key={task.id}
                  style={[
                    styles.taskItem,
                    task.completed && styles.taskCompleted,
                    (task as any).isRest && styles.restTask,
                  ]}
                  onPress={() => toggleTask(dayIndex, taskIndex)}
                >
                  <View
                    style={[
                      styles.taskCategoryIcon,
                      { backgroundColor: getCategoryColor((task as any).category) + '20' },
                    ]}
                  >
                    {getCategoryIcon((task as any).category).library === 'MaterialCommunityIcons' ? (
                      <MaterialCommunityIcons
                        name={getCategoryIcon((task as any).category).icon as any}
                        size={14}
                        color={getCategoryColor((task as any).category)}
                      />
                    ) : (
                      <FontAwesome5
                        name={getCategoryIcon((task as any).category).icon}
                        size={14}
                        color={getCategoryColor((task as any).category)}
                      />
                    )}
                  </View>

                  <View style={styles.taskContent}>
                    <Text
                      style={[
                        styles.taskText,
                        task.completed && styles.taskTextCompleted,
                      ]}
                    >
                      {task.name}
                    </Text>
                    {task.xp > 0 && (
                      <View style={styles.taskXPBadge}>
                        <FontAwesome5 name="star" size={9} color={theme.primary} />
                        <Text style={styles.taskXP}>{task.xp}</Text>
                      </View>
                    )}
                  </View>

                  {task.completed ? (
                    <FontAwesome5 name="check-circle" size={20} color="#10B981" />
                  ) : (task as any).workoutId ? (
                    <FontAwesome5 name="play-circle" size={20} color={theme.primary} />
                  ) : (
                    <FontAwesome5 name="circle" size={20} color="#D1D5DB" />
                  )}
                </TouchableOpacity>
              ))}
            </View>
          );
        })}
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
  loadingText: {
    fontSize: 18,
    color: '#F97316',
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
  summaryCard: {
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
  summaryRow: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    marginBottom: 16,
  },
  summaryItem: {
    alignItems: 'center',
  },
  summaryIcon: {
    width: 48,
    height: 48,
    borderRadius: 24,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 8,
  },
  summaryValue: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#1F2937',
    marginBottom: 4,
  },
  summaryLabel: {
    fontSize: 12,
    color: '#6B7280',
  },
  weeklyProgressBar: {
    height: 8,
    backgroundColor: '#E5E7EB',
    borderRadius: 4,
    overflow: 'hidden',
  },
  weeklyProgressFill: {
    height: '100%',
    backgroundColor: '#10B981',
    borderRadius: 4,
  },
  todayCard: {
    backgroundColor: '#FFF7ED',
    borderRadius: 16,
    padding: 16,
    marginBottom: 16,
    borderWidth: 2,
    borderColor: '#F97316',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  todayHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
  },
  todayTitleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  todayTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#1F2937',
  },
  todayProgress: {
    backgroundColor: '#F97316',
    paddingHorizontal: 12,
    paddingVertical: 4,
    borderRadius: 12,
  },
  todayProgressText: {
    fontSize: 14,
    fontWeight: 'bold',
    color: '#FFFFFF',
  },
  todayTask: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
    paddingVertical: 14,
    paddingHorizontal: 12,
    marginBottom: 10,
    borderRadius: 12,
    gap: 12,
  },
  todayTaskCompleted: {
    backgroundColor: '#F0FDF4',
  },
  restTask: {
    backgroundColor: '#F9FAFB',
    opacity: 0.7,
  },
  todayTaskContent: {
    flex: 1,
  },
  todayTaskText: {
    fontSize: 15,
    fontWeight: '600',
    color: '#1F2937',
    marginBottom: 4,
  },
  todayTaskTextCompleted: {
    textDecorationLine: 'line-through',
    color: '#9CA3AF',
  },
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    marginBottom: 12,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#1F2937',
  },
  dayCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    padding: 16,
    marginBottom: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 3,
    elevation: 2,
  },
  dayCardToday: {
    borderWidth: 2,
    borderColor: '#BFDBFE',
    backgroundColor: '#EFF6FF',
  },
  dayHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  dayTitleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  dayTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#1F2937',
  },
  dayTitleToday: {
    color: '#3B82F6',
  },
  todayBadge: {
    backgroundColor: '#3B82F6',
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 6,
  },
  todayBadgeText: {
    fontSize: 10,
    fontWeight: 'bold',
    color: '#FFFFFF',
  },
  dayTaskCount: {
    fontSize: 14,
    fontWeight: '600',
    color: '#6B7280',
  },
  taskItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 10,
    paddingHorizontal: 8,
    marginBottom: 8,
    backgroundColor: '#F9FAFB',
    borderRadius: 10,
    gap: 10,
  },
  taskCompleted: {
    backgroundColor: '#F0FDF4',
  },
  taskCategoryIcon: {
    width: 32,
    height: 32,
    borderRadius: 16,
    justifyContent: 'center',
    alignItems: 'center',
  },
  taskContent: {
    flex: 1,
  },
  taskText: {
    fontSize: 14,
    color: '#1F2937',
    marginBottom: 4,
  },
  taskTextCompleted: {
    textDecorationLine: 'line-through',
    color: '#9CA3AF',
  },
  taskXPBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    alignSelf: 'flex-start',
    backgroundColor: '#FFF7ED',
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 6,
    gap: 3,
  },
  taskXP: {
    fontSize: 11,
    fontWeight: '600',
    color: '#F97316',
  },
});
