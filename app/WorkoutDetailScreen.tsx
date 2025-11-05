import { useRouter, useLocalSearchParams } from 'expo-router';
import { ScrollView, StyleSheet, Text, TouchableOpacity, View, Image } from 'react-native';
import { useTheme } from '../contexts/ThemeContext';

// Mock data - would come from Firestore in production
const WORKOUT_DETAILS: any = {
  '1': {
    id: '1',
    title: 'זריקות חופשיות - טכניקה נכונה',
    category: 'shooting',
    difficulty: 'beginner',
    duration: 15,
    xp: 40,
    thumbnail: require('../assets/images/basketball-hero.jpg'),
    coachName: 'מאמן דני',
    coachAvatar: '👨‍🏫',
    description: 'למד את הטכניקה הנכונה לזריקות חופשיות. אימון זה מתמקד בעמידה, איזון, ומיקום ידיים.',
    skillsTaught: ['טכניקת זריקה נכונה', 'איזון גוף', 'מיקום ידיים', 'מעקב אחרי הכדור'],
    equipment: ['כדור כדורסל', 'סל', 'מרחב 3x3 מטר'],
    completedBy: 23,
    rating: 4.8,
    completed: false,
    lastCompleted: null,
  },
  '2': {
    id: '2',
    title: 'דריבל בסיסי',
    category: 'dribbling',
    difficulty: 'beginner',
    duration: 10,
    xp: 30,
    thumbnail: require('../assets/images/basketball-hero.jpg'),
    coachName: 'מאמן רון',
    coachAvatar: '🏀',
    description: 'יסודות הדריבל - למד לשלוט בכדור ביד אחת ובשתי ידיים.',
    skillsTaught: ['דריבל ביד אחת', 'מעבר ידיים', 'שליטה בכדור', 'קצב נכון'],
    equipment: ['כדור כדורסל', 'מרחב פתוח'],
    completedBy: 45,
    rating: 4.9,
    completed: true,
    lastCompleted: '2025-10-10',
  },
};

export default function WorkoutDetailScreen() {
  const router = useRouter();
  const { theme } = useTheme();
  const { id } = useLocalSearchParams();
  const workout = WORKOUT_DETAILS[id as string];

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

  const difficultyColors: any = {
    beginner: { color: '#22c55e', label: '🟢 מתחיל' },
    intermediate: { color: '#eab308', label: '🟡 ביניים' },
    advanced: { color: '#ef4444', label: '🔴 מתקדם' },
  };

  const diffBadge = difficultyColors[workout.difficulty];

  return (
    <View style={[styles.container, { backgroundColor: theme.background }]}>
      {/* Header with back button */}
      <View style={[styles.header, { backgroundColor: theme.headerBackground }]}>
        <TouchableOpacity style={styles.headerBackButton} onPress={() => router.back()}>
          <Text style={styles.headerBackIcon}>←</Text>
        </TouchableOpacity>
        <Text style={[styles.headerTitle, { color: theme.headerText }]}>פרטי אימון</Text>
        <TouchableOpacity style={styles.headerBookmark}>
          <Text style={styles.headerBookmarkIcon}>🔖</Text>
        </TouchableOpacity>
      </View>

      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}
      >
        {/* Video Preview / Cover Image */}
        <View style={styles.videoContainer}>
          <Image source={workout.thumbnail} style={styles.videoPreview} />
          <View style={styles.playOverlay}>
            <View style={styles.playButton}>
              <Text style={styles.playIcon}>▶️</Text>
            </View>
            <Text style={styles.previewText}>תצוגה מקדימה</Text>
          </View>
          {workout.completed && (
            <View style={styles.completedOverlay}>
              <Text style={styles.completedText}>✅ הושלם</Text>
            </View>
          )}
        </View>

        {/* Info Section */}
        <View style={styles.infoSection}>
          <Text style={styles.title}>{workout.title}</Text>

          <View style={styles.coachSection}>
            <View style={styles.coachInfo}>
              <Text style={styles.coachAvatar}>{workout.coachAvatar}</Text>
              <Text style={styles.coachName}>{workout.coachName}</Text>
            </View>
          </View>

          <Text style={styles.description}>{workout.description}</Text>

          <View style={styles.metaRow}>
            <View style={[styles.metaBadge, { backgroundColor: diffBadge.color }]}>
              <Text style={styles.metaBadgeText}>{diffBadge.label}</Text>
            </View>
            <View style={styles.metaBadge}>
              <Text style={styles.metaBadgeIcon}>⏱️</Text>
              <Text style={styles.metaBadgeText}>{workout.duration} דק׳</Text>
            </View>
            <View style={styles.metaBadge}>
              <Text style={styles.metaBadgeIcon}>⭐</Text>
              <Text style={styles.metaBadgeText}>+{workout.xp} XP</Text>
            </View>
          </View>
        </View>

        {/* What You'll Learn */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>מה תלמד</Text>
          {workout.skillsTaught.map((skill: string, index: number) => (
            <View key={index} style={styles.listItem}>
              <Text style={styles.listIcon}>✓</Text>
              <Text style={styles.listText}>{skill}</Text>
            </View>
          ))}
        </View>

        {/* Equipment Needed */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>ציוד נדרש</Text>
          {workout.equipment.map((item: string, index: number) => (
            <View key={index} style={styles.listItem}>
              <Text style={styles.listIcon}>🏀</Text>
              <Text style={styles.listText}>{item}</Text>
            </View>
          ))}
        </View>

        {/* Recent Completions */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>השלמות אחרונות</Text>
          <View style={styles.completionsCard}>
            <Text style={styles.completionsText}>
              {workout.completedBy} ילדים השלימו את האימון הזה היום 🔥
            </Text>
            <View style={styles.avatarsRow}>
              {['👦', '👧', '👦', '👧', '👦'].map((avatar, index) => (
                <View key={index} style={styles.avatar}>
                  <Text style={styles.avatarText}>{avatar}</Text>
                </View>
              ))}
            </View>
          </View>
        </View>

        {/* Rating */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>דירוג</Text>
          <View style={styles.ratingCard}>
            <Text style={styles.ratingStars}>{'⭐'.repeat(Math.round(workout.rating))}</Text>
            <Text style={styles.ratingValue}>{workout.rating} מתוך 5</Text>
          </View>
        </View>

        {workout.completed && workout.lastCompleted && (
          <View style={styles.lastCompletedCard}>
            <Text style={styles.lastCompletedText}>
              השלמת לאחרונה: {new Date(workout.lastCompleted).toLocaleDateString('he-IL')}
            </Text>
          </View>
        )}
      </ScrollView>

      {/* Start Button */}
      <View style={styles.bottomContainer}>
        <TouchableOpacity
          style={styles.startButton}
          onPress={() =>
            router.push({
              pathname: '/WorkoutPlayerScreen',
              params: { id: workout.id },
            })
          }
        >
          <Text style={styles.startButtonText}>
            {workout.completed ? '🔁 אמן שוב' : '▶️ התחל אימון'}
          </Text>
        </TouchableOpacity>
        <TouchableOpacity style={styles.shareButton}>
          <Text style={styles.shareButtonText}>שתף 📤</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#fff',
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingTop: 60,
    paddingHorizontal: 20,
    paddingBottom: 15,
    backgroundColor: '#f97316',
    borderBottomWidth: 3,
    borderBottomColor: '#fff',
  },
  headerBackButton: {
    padding: 8,
  },
  headerBackIcon: {
    fontSize: 24,
    color: '#fff',
    fontWeight: 'bold',
  },
  headerTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#fff',
  },
  headerBookmark: {
    padding: 8,
  },
  headerBookmarkIcon: {
    fontSize: 24,
  },
  scrollView: {
    flex: 1,
  },
  content: {
    paddingBottom: 120,
  },
  videoContainer: {
    width: '100%',
    height: 250,
    position: 'relative',
    backgroundColor: '#000',
  },
  videoPreview: {
    width: '100%',
    height: '100%',
  },
  playOverlay: {
    ...StyleSheet.absoluteFillObject,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: 'rgba(0, 0, 0, 0.3)',
  },
  playButton: {
    width: 70,
    height: 70,
    borderRadius: 35,
    backgroundColor: 'rgba(249, 115, 22, 0.9)',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 8,
  },
  playIcon: {
    fontSize: 30,
  },
  previewText: {
    color: '#fff',
    fontSize: 14,
    fontWeight: '600',
  },
  completedOverlay: {
    position: 'absolute',
    top: 16,
    right: 16,
    backgroundColor: 'rgba(255, 255, 255, 0.95)',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 20,
  },
  completedText: {
    fontSize: 14,
    fontWeight: 'bold',
    color: '#22c55e',
  },
  infoSection: {
    padding: 20,
    borderBottomWidth: 1,
    borderBottomColor: '#f0f0f0',
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 12,
    textAlign: 'right',
  },
  coachSection: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12,
  },
  coachInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  coachAvatar: {
    fontSize: 32,
  },
  coachName: {
    fontSize: 16,
    fontWeight: '600',
    color: '#666',
  },
  description: {
    fontSize: 16,
    color: '#666',
    lineHeight: 24,
    marginBottom: 16,
    textAlign: 'right',
  },
  metaRow: {
    flexDirection: 'row',
    gap: 8,
    flexWrap: 'wrap',
  },
  metaBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 12,
    paddingVertical: 6,
    backgroundColor: '#f0f0f0',
    borderRadius: 16,
    gap: 4,
  },
  metaBadgeIcon: {
    fontSize: 14,
  },
  metaBadgeText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#fff',
  },
  section: {
    padding: 20,
    borderBottomWidth: 1,
    borderBottomColor: '#f0f0f0',
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#f97316',
    marginBottom: 12,
    textAlign: 'right',
  },
  listItem: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 8,
    gap: 8,
  },
  listIcon: {
    fontSize: 16,
    color: '#f97316',
  },
  listText: {
    fontSize: 16,
    color: '#666',
    flex: 1,
    textAlign: 'right',
  },
  completionsCard: {
    backgroundColor: '#fff5f0',
    borderRadius: 12,
    padding: 16,
    borderWidth: 2,
    borderColor: '#f97316',
  },
  completionsText: {
    fontSize: 14,
    color: '#333',
    marginBottom: 12,
    textAlign: 'center',
  },
  avatarsRow: {
    flexDirection: 'row',
    justifyContent: 'center',
    gap: -8,
  },
  avatar: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: '#fff',
    borderWidth: 2,
    borderColor: '#f97316',
    justifyContent: 'center',
    alignItems: 'center',
  },
  avatarText: {
    fontSize: 24,
  },
  ratingCard: {
    backgroundColor: '#fff5f0',
    borderRadius: 12,
    padding: 16,
    alignItems: 'center',
    borderWidth: 2,
    borderColor: '#f97316',
  },
  ratingStars: {
    fontSize: 24,
    marginBottom: 8,
  },
  ratingValue: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#333',
  },
  lastCompletedCard: {
    margin: 20,
    padding: 16,
    backgroundColor: '#22c55e',
    borderRadius: 12,
    alignItems: 'center',
  },
  lastCompletedText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#fff',
  },
  bottomContainer: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    padding: 16,
    backgroundColor: '#fff',
    borderTopWidth: 1,
    borderTopColor: '#f0f0f0',
    gap: 12,
  },
  startButton: {
    backgroundColor: '#f97316',
    borderRadius: 12,
    padding: 18,
    alignItems: 'center',
    borderBottomWidth: 4,
    borderBottomColor: '#c2410c',
  },
  startButtonText: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#fff',
  },
  shareButton: {
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 14,
    alignItems: 'center',
    borderWidth: 2,
    borderColor: '#f97316',
  },
  shareButtonText: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#f97316',
  },
  errorText: {
    fontSize: 18,
    color: '#666',
    textAlign: 'center',
    marginTop: 100,
  },
  backButton: {
    alignSelf: 'center',
    marginTop: 20,
    padding: 16,
    backgroundColor: '#f97316',
    borderRadius: 12,
  },
  backButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: 'bold',
  },
});
