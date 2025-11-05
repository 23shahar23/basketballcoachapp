import { useRouter } from 'expo-router';
import { useCallback, useState, useEffect } from 'react';
import { ScrollView, StyleSheet, Text, TouchableOpacity, View, Image } from 'react-native';
import { FontAwesome5, Ionicons, MaterialCommunityIcons } from '@expo/vector-icons';
import { useFocusEffect } from '@react-navigation/native';
import { useTheme } from '../../contexts/ThemeContext';
import { Asset } from 'expo-asset';

interface Workout {
  id: string;
  title: string;
  category: string;
  duration: number;
  xp: number;
  completed: boolean;
  scheduled: boolean;
}

interface DaySchedule {
  date: Date;
  dayName: string;
  dayNumber: number;
  isToday: boolean;
  workouts: Workout[];
}

export default function ScheduleScreen() {
  const router = useRouter();
  const { theme } = useTheme();
  const [selectedDay, setSelectedDay] = useState<number>(new Date().getDay());

  // Generate week schedule (sample data - will connect to Firebase later)
  const getWeekSchedule = (): DaySchedule[] => {
    const today = new Date();
    const currentDay = today.getDay();
    const weekDays = ['ראשון', 'שני', 'שלישי', 'רביעי', 'חמישי', 'שישי', 'שבת'];

    // Sample workouts for the week
    const weekWorkouts: { [key: number]: Workout[] } = {
      0: [ // Sunday
        { id: '1', title: 'זריקות חופשיות', category: 'shooting', duration: 15, xp: 50, completed: false, scheduled: true },
        { id: '2', title: 'דריבל בסיסי', category: 'dribbling', duration: 10, xp: 50, completed: false, scheduled: true },
      ],
      1: [ // Monday
        { id: '3', title: 'הגנה אישית', category: 'defense', duration: 12, xp: 75, completed: true, scheduled: true },
      ],
      2: [ // Tuesday
        { id: '4', title: 'תרגילי זריזות', category: 'conditioning', duration: 20, xp: 50, completed: true, scheduled: true },
        { id: '5', title: 'זריקות תלת נקודות', category: 'shooting', duration: 18, xp: 100, completed: false, scheduled: true },
      ],
      3: [ // Wednesday
        { id: '6', title: 'מהלכי תקיפה', category: 'offense', duration: 14, xp: 75, completed: false, scheduled: true },
      ],
      4: [ // Thursday
        { id: '7', title: 'כדרור מתקדם', category: 'dribbling', duration: 15, xp: 75, completed: false, scheduled: true },
      ],
      5: [ // Friday
        { id: '8', title: 'אימון משולב', category: 'conditioning', duration: 25, xp: 100, completed: false, scheduled: true },
      ],
      6: [], // Saturday - rest day
    };

    return weekDays.map((dayName, index) => {
      const date = new Date(today);
      date.setDate(today.getDate() - currentDay + index);

      return {
        date,
        dayName,
        dayNumber: date.getDate(),
        isToday: index === currentDay,
        workouts: weekWorkouts[index] || [],
      };
    });
  };

  const [weekSchedule] = useState<DaySchedule[]>(getWeekSchedule());

  // Preload rest mascot image for instant display
  useEffect(() => {
    const preloadImage = async () => {
      try {
        await Asset.fromModule(require('../../assets/images/rest-mascot.png')).downloadAsync();
      } catch (error) {
        console.log('Failed to preload rest mascot image:', error);
      }
    };
    preloadImage();
  }, []);

  // Reload data when screen comes into focus
  useFocusEffect(
    useCallback(() => {
      // Here we would reload schedule from Firebase
    }, [])
  );

  const getCategoryIcon = (category: string): { icon: string; library?: string } => {
    switch (category) {
      case 'shooting': return { icon: 'basketball-ball' };
      case 'dribbling': return { icon: 'hand-paper' };
      case 'defense': return { icon: 'shield-alt' };
      case 'offense': return { icon: 'sword', library: 'MaterialCommunityIcons' };
      case 'conditioning': return { icon: 'heartbeat' };
      default: return { icon: 'dumbbell' };
    }
  };

  const getCategoryColor = (category: string): string => {
    switch (category) {
      case 'shooting': return '#EF4444';
      case 'dribbling': return '#F59E0B';
      case 'defense': return '#3B82F6';
      case 'offense': return '#8B5CF6';
      case 'conditioning': return '#10B981';
      default: return '#F97316';
    }
  };

  const selectedDayData = weekSchedule[selectedDay];
  const todayData = weekSchedule.find(d => d.isToday);
  const todayWorkouts = todayData?.workouts || [];
  const todayCompleted = todayWorkouts.filter(w => w.completed).length;
  const todayTotal = todayWorkouts.length;

  return (
    <View style={[styles.container, { backgroundColor: theme.background }]}>
      {/* Header */}
      <View style={[styles.header, { backgroundColor: theme.headerBackground }]}>
        <Text style={[styles.headerTitle, { color: theme.headerText }]}>לוח אימונים</Text>
      </View>

      <ScrollView style={styles.scrollView} showsVerticalScrollIndicator={false}>
        <View style={styles.content}>
          {/* Week Calendar */}
          <View style={styles.calendarSection}>
            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={false}
              contentContainerStyle={styles.weekDays}
            >
              {weekSchedule.map((day, index) => (
                <TouchableOpacity
                  key={index}
                  style={[
                    styles.dayCard,
                    selectedDay === index && styles.dayCardActive,
                    day.isToday && styles.dayCardToday,
                  ]}
                  onPress={() => setSelectedDay(index)}
                >
                  <Text
                    style={[
                      styles.dayName,
                      selectedDay === index && styles.dayNameActive,
                      day.isToday && styles.dayNameToday,
                    ]}
                  >
                    {day.dayName}
                  </Text>
                  <Text
                    style={[
                      styles.dayNumber,
                      selectedDay === index && styles.dayNumberActive,
                      day.isToday && styles.dayNumberToday,
                    ]}
                  >
                    {day.dayNumber}
                  </Text>
                  {day.workouts.length > 0 && (
                    <View style={styles.workoutIndicator}>
                      <View
                        style={[
                          styles.indicatorDot,
                          day.workouts.every(w => w.completed) && styles.indicatorDotCompleted,
                        ]}
                      />
                    </View>
                  )}
                </TouchableOpacity>
              ))}
            </ScrollView>
          </View>

          {/* Selected Day Workouts */}
          <View style={styles.workoutsSection}>
            <Text style={styles.sectionTitle}>
              {selectedDayData.isToday
                ? 'האימונים שלי היום'
                : `אימונים ליום ${selectedDayData.dayName}`}
            </Text>

            {selectedDayData.workouts.length === 0 ? (
              <View style={styles.emptyState}>
                <Image
                  source={require('../../assets/images/rest-mascot.png')}
                  style={styles.restMascotImage}
                />
                <Text style={styles.emptyText}>יום מנוחה</Text>
                <Text style={styles.emptySubtext}>אין אימונים מתוכננים להיום</Text>
              </View>
            ) : (
              <View style={styles.workoutsList}>
                {selectedDayData.workouts.map((workout, index) => (
                  <TouchableOpacity
                    key={workout.id}
                    style={[
                      styles.workoutCard,
                      workout.completed && styles.workoutCardCompleted,
                    ]}
                    onPress={() => {
                      if (!workout.completed) {
                        router.push(`/WorkoutPlayerScreen?id=${workout.id}`);
                      }
                    }}
                    disabled={workout.completed}
                  >
                    {/* Workout Number */}
                    <View style={styles.workoutNumber}>
                      <Text style={styles.workoutNumberText}>{index + 1}</Text>
                    </View>

                    {/* Workout Icon */}
                    <View
                      style={[
                        styles.workoutIcon,
                        { backgroundColor: getCategoryColor(workout.category) + '20' },
                      ]}
                    >
                      {getCategoryIcon(workout.category).library === 'MaterialCommunityIcons' ? (
                        <MaterialCommunityIcons
                          name={getCategoryIcon(workout.category).icon as any}
                          size={24}
                          color={getCategoryColor(workout.category)}
                        />
                      ) : (
                        <FontAwesome5
                          name={getCategoryIcon(workout.category).icon}
                          size={24}
                          color={getCategoryColor(workout.category)}
                        />
                      )}
                    </View>

                    {/* Workout Info */}
                    <View style={styles.workoutInfo}>
                      <Text
                        style={[
                          styles.workoutTitle,
                          workout.completed && styles.workoutTitleCompleted,
                        ]}
                      >
                        {workout.title}
                      </Text>
                      <View style={styles.workoutMeta}>
                        <View style={styles.metaItem}>
                          <FontAwesome5 name="clock" size={12} color="#6B7280" />
                          <Text style={styles.metaText}>{workout.duration} דק׳</Text>
                        </View>
                        <View style={styles.metaItem}>
                          <FontAwesome5 name="star" size={12} color="#F97316" />
                          <Text style={styles.metaText}>+{workout.xp} XP</Text>
                        </View>
                      </View>
                    </View>

                    {/* Status Button */}
                    {workout.completed ? (
                      <View style={styles.completedBadge}>
                        <FontAwesome5 name="check-circle" size={24} color="#10B981" />
                      </View>
                    ) : (
                      <View style={styles.startButton}>
                        <FontAwesome5 name="play" size={16} color="#F97316" />
                      </View>
                    )}
                  </TouchableOpacity>
                ))}
              </View>
            )}
          </View>

          {/* Quick Actions */}
          {selectedDayData.isToday && selectedDayData.workouts.length > 0 && (
            <View style={styles.quickActions}>
              <TouchableOpacity
                style={styles.actionButton}
                onPress={() => router.push('/QuickWorkoutScreen')}
              >
                <FontAwesome5 name="plus-circle" size={18} color="#F97316" />
                <Text style={styles.actionButtonText}>הוסף אימון</Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={[styles.actionButton, styles.actionButtonSecondary]}
                onPress={() => router.push('/WeeklyBoardScreen')}
              >
                <FontAwesome5 name="list" size={18} color="#FFFFFF" />
                <Text style={[styles.actionButtonText, styles.actionButtonTextSecondary]}>
                  לוח שבועי
                </Text>
              </TouchableOpacity>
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
  header: {
    backgroundColor: '#F97316',
    paddingHorizontal: 16,
    paddingTop: 50,
    paddingBottom: 8,
  },
  headerTitle: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#FFFFFF',
    marginBottom: 0,
    textAlign: 'right',
  },
  headerStats: {
    flexDirection: 'row',
    gap: 8,
  },
  statBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(255, 255, 255, 0.2)',
    paddingHorizontal: 8,
    paddingVertical: 8,
    borderRadius: 20,
    gap: 6,
  },
  statText: {
    fontSize: 13,
    fontWeight: '600',
    color: '#FFFFFF',
  },
  scrollView: {
    flex: 1,
  },
  content: {
    paddingBottom: 40,
  },
  calendarSection: {
    backgroundColor: '#FFFFFF',
    paddingVertical: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#E5E7EB',
  },
  weekDays: {
    paddingHorizontal: 16,
    gap: 12,
  },
  dayCard: {
    width: 70,
    alignItems: 'center',
    paddingVertical: 12,
    paddingHorizontal: 8,
    borderRadius: 12,
    backgroundColor: '#F9FAFB',
    borderWidth: 2,
    borderColor: 'transparent',
  },
  dayCardActive: {
    backgroundColor: '#FFF7ED',
    borderColor: '#F97316',
  },
  dayCardToday: {
    borderColor: '#BFDBFE',
  },
  dayName: {
    fontSize: 12,
    fontWeight: '600',
    color: '#6B7280',
    marginBottom: 4,
  },
  dayNameActive: {
    color: '#F97316',
  },
  dayNameToday: {
    color: '#3B82F6',
  },
  dayNumber: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#1F2937',
  },
  dayNumberActive: {
    color: '#F97316',
  },
  dayNumberToday: {
    color: '#3B82F6',
  },
  workoutIndicator: {
    marginTop: 6,
  },
  indicatorDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: '#F97316',
  },
  indicatorDotCompleted: {
    backgroundColor: '#10B981',
  },
  todayCard: {
    margin: 16,
    padding: 16,
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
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
    marginBottom: 12,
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
  progressBadge: {
    backgroundColor: '#FFF7ED',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 8,
  },
  progressText: {
    fontSize: 14,
    fontWeight: 'bold',
    color: '#F97316',
  },
  progressSection: {
    gap: 8,
  },
  progressBar: {
    height: 8,
    backgroundColor: '#E5E7EB',
    borderRadius: 4,
    overflow: 'hidden',
  },
  progressFill: {
    height: '100%',
    backgroundColor: '#10B981',
    borderRadius: 4,
  },
  progressLabel: {
    fontSize: 13,
    color: '#6B7280',
    textAlign: 'center',
  },
  restDay: {
    alignItems: 'center',
    paddingVertical: 20,
  },
  restMascotImage: {
    width: 120,
    height: 120,
    resizeMode: 'contain',
  },
  restDayText: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#1F2937',
    marginTop: 12,
  },
  restDaySubtext: {
    fontSize: 14,
    color: '#6B7280',
    marginTop: 4,
  },
  workoutsSection: {
    padding: 16,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#1F2937',
    marginBottom: 16,
    textAlign: 'right',
  },
  workoutsList: {
    gap: 12,
  },
  workoutCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    padding: 16,
    flexDirection: 'row',
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  workoutCardCompleted: {
    opacity: 0.6,
  },
  workoutNumber: {
    width: 28,
    height: 28,
    borderRadius: 14,
    backgroundColor: '#F3F4F6',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  workoutNumberText: {
    fontSize: 14,
    fontWeight: 'bold',
    color: '#6B7280',
  },
  workoutIcon: {
    width: 50,
    height: 50,
    borderRadius: 25,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  workoutInfo: {
    flex: 1,
  },
  workoutTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#1F2937',
    marginBottom: 6,
    textAlign: 'right',
  },
  workoutTitleCompleted: {
    textDecorationLine: 'line-through',
    color: '#6B7280',
  },
  workoutMeta: {
    flexDirection: 'row-reverse',
    justifyContent: 'flex-end',
    gap: 12,
  },
  metaItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  metaText: {
    fontSize: 12,
    color: '#6B7280',
  },
  completedBadge: {
    marginLeft: 8,
  },
  startButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: '#FFF7ED',
    justifyContent: 'center',
    alignItems: 'center',
    marginLeft: 8,
  },
  emptyState: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 60,
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    marginTop: 8,
  },
  emptyText: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#1F2937',
    marginTop: 16,
  },
  emptySubtext: {
    fontSize: 14,
    color: '#6B7280',
    marginTop: 8,
    textAlign: 'center',
  },
  quickActions: {
    flexDirection: 'row',
    paddingHorizontal: 16,
    gap: 12,
    marginTop: 8,
  },
  actionButton: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#FFFFFF',
    paddingVertical: 14,
    borderRadius: 12,
    gap: 8,
    borderWidth: 2,
    borderColor: '#F97316',
  },
  actionButtonSecondary: {
    backgroundColor: '#F97316',
    borderColor: '#F97316',
  },
  actionButtonText: {
    fontSize: 15,
    fontWeight: '600',
    color: '#F97316',
  },
  actionButtonTextSecondary: {
    color: '#FFFFFF',
  },
});
