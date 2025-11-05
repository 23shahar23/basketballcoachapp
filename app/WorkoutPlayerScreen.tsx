import { useRouter, useLocalSearchParams } from 'expo-router';
import { useState, useRef, useEffect } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Dimensions, Alert } from 'react-native';
import { FontAwesome5, Ionicons } from '@expo/vector-icons';
import YoutubePlayer from 'react-native-youtube-iframe';
import { calculateWorkoutXP, trackVideoView } from '../utils/gamification';
import { auth, db } from '../config/firebase';
import { collection, query, where, getDocs } from 'firebase/firestore';
import { useTheme } from '../contexts/ThemeContext';

const { width, height } = Dimensions.get('window');

// Mock workout data - in production this would come from Firestore
const WORKOUTS: any = {
  '1': {
    id: '1',
    title: 'זריקות חופשיות - טכניקה נכונה',
    category: 'shooting',
    difficulty: 'beginner',
    duration: 15,
    youtubeId: 'YbgnlkJPga4',
  },
  '2': {
    id: '2',
    title: 'דריבל בסיסי',
    category: 'dribbling',
    difficulty: 'beginner',
    duration: 10,
    youtubeId: 'YbgnlkJPga4',
  },
  '3': {
    id: '3',
    title: 'הגנה אישית',
    category: 'defense',
    difficulty: 'intermediate',
    duration: 12,
    youtubeId: 'YbgnlkJPga4',
  },
  '4': {
    id: '4',
    title: 'זריקות תלת נקודות',
    category: 'shooting',
    difficulty: 'advanced',
    duration: 18,
    youtubeId: 'YbgnlkJPga4',
  },
  '5': {
    id: '5',
    title: 'מהלכי תקיפה',
    category: 'offense',
    difficulty: 'intermediate',
    duration: 14,
    youtubeId: 'YbgnlkJPga4',
  },
  '6': {
    id: '6',
    title: 'תרגילי זריזות',
    category: 'conditioning',
    difficulty: 'beginner',
    duration: 20,
    youtubeId: 'YbgnlkJPga4',
  },
  '7': {
    id: '7',
    title: 'כדרור מתקדם',
    category: 'dribbling',
    difficulty: 'intermediate',
    duration: 15,
    youtubeId: 'YbgnlkJPga4',
  },
  '8': {
    id: '8',
    title: 'אימון משולב',
    category: 'conditioning',
    difficulty: 'intermediate',
    duration: 25,
    youtubeId: 'YbgnlkJPga4',
  },
};

export default function WorkoutPlayerScreen() {
  const router = useRouter();
  const { theme } = useTheme();
  const { id } = useLocalSearchParams();
  const workout = WORKOUTS[id as string];

  const [isPlaying, setIsPlaying] = useState(false);
  const [videoEnded, setVideoEnded] = useState(false);
  const [canComplete, setCanComplete] = useState(false);
  const [watchedPercentage, setWatchedPercentage] = useState(0);
  const [alreadyCompleted, setAlreadyCompleted] = useState(false);
  const [checkingCompletion, setCheckingCompletion] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const playerRef = useRef(null);

  // Calculate XP for this workout
  const xpReward = workout ? calculateWorkoutXP(workout.duration, workout.difficulty) : 0;

  // Check if workout was already completed
  useEffect(() => {
    checkIfCompleted();
  }, []);

  const checkIfCompleted = async () => {
    const user = auth.currentUser;
    if (!user || !workout) {
      setCheckingCompletion(false);
      return;
    }

    try {
      const workoutsRef = collection(db, 'users', user.uid, 'workouts');
      const q = query(workoutsRef, where('workoutId', '==', workout.id));
      const querySnapshot = await getDocs(q);

      if (!querySnapshot.empty) {
        setAlreadyCompleted(true);
        console.log('✅ Workout already completed - no XP will be awarded');
      }
    } catch (error) {
      console.error('Error checking completion status:', error);
    } finally {
      setCheckingCompletion(false);
    }
  };

  // Auto-enable complete button after 10 seconds (for testing)
  // In production, you might want to require watching the full video
  useEffect(() => {
    const timer = setTimeout(() => {
      setCanComplete(true);
    }, 10000); // 10 seconds

    return () => clearTimeout(timer);
  }, []);

  if (!workout) {
    return (
      <View style={[styles.container, { backgroundColor: theme.background }]}>
        <Text style={styles.errorText}>אימון לא נמצא</Text>
        <TouchableOpacity style={styles.backButton} onPress={() => router.back()}>
          <Text style={styles.backButtonText}>חזור</Text>
        </TouchableOpacity>
      </View>
    );
  }

  const handleComplete = () => {
    // Prevent duplicate submissions (critical fix!)
    if (isSubmitting) {
      console.log('⚠️ Already submitting, ignoring duplicate click');
      return;
    }

    if (!canComplete) {
      Alert.alert(
        'המתן קצת',
        'צפה בסרטון לפחות 10 שניות לפני השלמת האימון',
        [{ text: 'אוקיי' }]
      );
      return;
    }

    if (alreadyCompleted) {
      Alert.alert(
        'אימון הושלם',
        `כבר השלמת את האימון הזה בעבר. אתה יכול לצפות שוב לתרגול, אבל לא תקבל XP נוסף.`,
        [
          { text: 'צפה שוב', style: 'cancel' },
          {
            text: 'חזור לבית',
            onPress: () => router.replace('/(tabs)/home')
          }
        ]
      );
      return;
    }

    // Set submitting flag to prevent double-clicks
    setIsSubmitting(true);
    console.log('✅ Navigating to completion screen...');

    // Navigate to completion screen with workout data (only if first time)
    router.push({
      pathname: '/WorkoutCompletionScreen',
      params: {
        workoutId: workout.id,
        workoutTitle: workout.title,
        category: workout.category,
        difficulty: workout.difficulty,
        duration: workout.duration,
      },
    });

    // Reset flag after navigation (in case user comes back)
    setTimeout(() => setIsSubmitting(false), 2000);
  };

  const handleVideoStateChange = async (state: string) => {
    console.log('Video state:', state);

    if (state === 'playing') {
      setIsPlaying(true);
    } else if (state === 'paused') {
      setIsPlaying(false);
    } else if (state === 'ended') {
      setIsPlaying(false);
      setVideoEnded(true);
      setCanComplete(true);

      // Track video view for challenges (only if NOT already completed!)
      const user = auth.currentUser;
      if (user && !alreadyCompleted) {
        try {
          await trackVideoView(user.uid);
          console.log('✅ Video view tracked successfully');
        } catch (error) {
          console.error('Error tracking video view:', error);
        }
      } else if (alreadyCompleted) {
        console.log('⏭️ Video already completed - not tracking for challenges');
      }

      // Optionally auto-navigate to completion
      // handleComplete();
    }
  };

  return (
    <View style={[styles.container, { backgroundColor: theme.background }]}>
      {/* Header Bar */}
      <View style={styles.topBar}>
        <TouchableOpacity
          style={styles.backIconButton}
          onPress={() => router.back()}
        >
          <Ionicons name="close" size={28} color={theme.headerText} />
        </TouchableOpacity>
        <View style={styles.topBarInfo}>
          <Text style={styles.workoutTitle}>{workout.title}</Text>
          <Text style={styles.workoutDuration}>{workout.duration} דקות</Text>
        </View>
      </View>

      {/* YouTube Video Player */}
      <View style={styles.videoContainer}>
        <YoutubePlayer
          height={height * 0.5}
          width={width}
          videoId={workout.youtubeId}
          play={isPlaying}
          onChangeState={handleVideoStateChange}
        />
      </View>

      {/* Completion Status Banner */}
      {alreadyCompleted && (
        <View style={styles.completedBanner}>
          <FontAwesome5 name="check-circle" size={20} color="#10B981" />
          <Text style={styles.completedText}>✓ אימון הושלם - אין XP נוסף</Text>
        </View>
      )}

      {/* Video Status Indicator */}
      {videoEnded && !alreadyCompleted && (
        <View style={styles.videoEndedBanner}>
          <FontAwesome5 name="check-circle" size={20} color="#10B981" />
          <Text style={styles.videoEndedText}>הסרטון הסתיים - כל הכבוד!</Text>
        </View>
      )}

      {!canComplete && !alreadyCompleted && (
        <View style={styles.watchingBanner}>
          <FontAwesome5 name="eye" size={16} color={theme.primary} />
          <Text style={styles.watchingText}>צפה בסרטון להשלמת האימון...</Text>
        </View>
      )}

      {/* Info Panel (below video) */}
      <View style={styles.infoPanel}>
        <View style={styles.infoBadge}>
          <FontAwesome5 name="dumbbell" size={16} color={theme.primary} />
          <Text style={styles.infoBadgeText}>
            {workout.difficulty === 'beginner' ? 'מתחיל' :
             workout.difficulty === 'intermediate' ? 'ביניים' : 'מתקדם'}
          </Text>
        </View>
        <View style={styles.infoBadge}>
          <FontAwesome5 name="clock" size={16} color={theme.primary} />
          <Text style={styles.infoBadgeText}>{workout.duration} דק׳</Text>
        </View>
        <View style={styles.infoBadge}>
          <FontAwesome5 name="star" size={16} color={theme.primary} />
          <Text style={styles.infoBadgeText}>+{xpReward} XP</Text>
        </View>
      </View>

      {/* Complete Button */}
      <View style={styles.buttonContainer}>
        <TouchableOpacity
          style={[
            styles.completeButton,
            !canComplete && styles.completeButtonDisabled,
          ]}
          onPress={handleComplete}
          disabled={!canComplete}
        >
          <FontAwesome5
            name={canComplete ? 'check-circle' : 'clock'}
            size={20}
            color={canComplete ? '#FFFFFF' : '#9CA3AF'}
          />
          <Text
            style={[
              styles.completeButtonText,
              !canComplete && styles.completeButtonTextDisabled,
            ]}
          >
            {canComplete ? 'סיימתי את האימון!' : 'צפה בסרטון...'}
          </Text>
        </TouchableOpacity>

        {canComplete && (
          <Text style={styles.readyText}>✓ מוכן להשלמה</Text>
        )}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#1F2937',
  },
  topBar: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingTop: 50,
    paddingHorizontal: 20,
    paddingBottom: 16,
    backgroundColor: '#111827',
  },
  backIconButton: {
    marginRight: 16,
  },
  topBarInfo: {
    flex: 1,
  },
  workoutTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#FFFFFF',
    marginBottom: 4,
  },
  workoutDuration: {
    fontSize: 14,
    color: '#E5E7EB',
  },
  videoContainer: {
    width: width,
    backgroundColor: '#000',
  },
  completedBanner: {
    backgroundColor: '#34D399',
    paddingVertical: 12,
    paddingHorizontal: 20,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
  },
  completedText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#FFFFFF',
  },
  videoEndedBanner: {
    backgroundColor: '#10B981',
    paddingVertical: 12,
    paddingHorizontal: 20,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
  },
  videoEndedText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#FFFFFF',
  },
  watchingBanner: {
    backgroundColor: 'rgba(249, 115, 22, 0.2)',
    paddingVertical: 10,
    paddingHorizontal: 20,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(249, 115, 22, 0.3)',
  },
  watchingText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#F97316',
  },
  infoPanel: {
    backgroundColor: '#1F2937',
    padding: 20,
    flexDirection: 'row',
    justifyContent: 'space-around',
    alignItems: 'center',
  },
  infoBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(249, 115, 22, 0.2)',
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 12,
    gap: 6,
  },
  infoBadgeText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#FFFFFF',
  },
  buttonContainer: {
    padding: 20,
    backgroundColor: '#1F2937',
    gap: 8,
  },
  completeButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#F97316',
    paddingVertical: 16,
    borderRadius: 12,
    gap: 8,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.2,
    shadowRadius: 4,
    elevation: 4,
  },
  completeButtonDisabled: {
    backgroundColor: '#374151',
    opacity: 0.6,
  },
  completeButtonText: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#FFFFFF',
  },
  completeButtonTextDisabled: {
    color: '#9CA3AF',
  },
  readyText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#10B981',
    textAlign: 'center',
  },
  errorText: {
    fontSize: 18,
    color: '#FFFFFF',
    textAlign: 'center',
    marginTop: 100,
  },
  backButton: {
    alignSelf: 'center',
    marginTop: 20,
    padding: 16,
    backgroundColor: '#F97316',
    borderRadius: 12,
  },
  backButtonText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: 'bold',
  },
});
