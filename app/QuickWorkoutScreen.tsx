import { useRouter } from 'expo-router';
import { ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { FontAwesome5, Ionicons, MaterialCommunityIcons } from '@expo/vector-icons';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { useTheme } from '../contexts/ThemeContext';

interface Workout {
  id: string;
  title: string;
  category: string;
  difficulty: 'beginner' | 'intermediate' | 'advanced';
  duration: number;
  youtubeId: string;
  description: string;
  xp: number;
}

const QUICK_WORKOUTS: Workout[] = [
  {
    id: '1',
    title: 'זריקות חופשיות - טכניקה נכונה',
    category: 'shooting',
    difficulty: 'beginner',
    duration: 15,
    youtubeId: 'YbgnlkJPga4',
    description: 'למד את היסודות של זריקות חופשיות מדויקות',
    xp: 50,
  },
  {
    id: '2',
    title: 'דריבל בסיסי',
    category: 'dribbling',
    difficulty: 'beginner',
    duration: 10,
    youtubeId: 'YbgnlkJPga4',
    description: 'תרגילי כדרור בסיסיים לשיפור השליטה בכדור',
    xp: 50,
  },
  {
    id: '3',
    title: 'הגנה אישית',
    category: 'defense',
    difficulty: 'intermediate',
    duration: 12,
    youtubeId: 'YbgnlkJPga4',
    description: 'טכניקות הגנה אפקטיביות ומיקום נכון',
    xp: 75,
  },
  {
    id: '4',
    title: 'זריקות תלת נקודות',
    category: 'shooting',
    difficulty: 'advanced',
    duration: 18,
    youtubeId: 'YbgnlkJPga4',
    description: 'שיפור דיוק מרחק ארוך',
    xp: 100,
  },
  {
    id: '5',
    title: 'מהלכי תקיפה',
    category: 'offense',
    difficulty: 'intermediate',
    duration: 14,
    youtubeId: 'YbgnlkJPga4',
    description: 'מהלכים יעילים לחדירות לסל',
    xp: 75,
  },
  {
    id: '6',
    title: 'תרגילי זריזות',
    category: 'conditioning',
    difficulty: 'beginner',
    duration: 20,
    youtubeId: 'YbgnlkJPga4',
    description: 'שיפור מהירות וזריזות במגרש',
    xp: 50,
  },
];

const CATEGORIES_BASE = [
  { id: 'all', icon: 'th-large', color: '#F97316' },
  { id: 'shooting', icon: 'basketball-ball', color: '#EF4444' },
  { id: 'dribbling', icon: 'hand-paper', color: '#F59E0B' },
  { id: 'defense', icon: 'shield-alt', color: '#3B82F6' },
  { id: 'offense', icon: 'sword', color: '#8B5CF6', library: 'MaterialCommunityIcons' },
  { id: 'conditioning', icon: 'heartbeat', color: '#10B981' },
];

export default function QuickWorkoutScreen() {
  const { t } = useTranslation();
  const router = useRouter();
  const { theme } = useTheme();
  const [selectedCategory, setSelectedCategory] = useState('all');

  const CATEGORIES = CATEGORIES_BASE.map(cat => ({
    ...cat,
    name: t(`workouts.categories.${cat.id === 'all' ? 'all' : cat.id === 'conditioning' ? 'fitness' : cat.id}`)
  }));

  const filteredWorkouts = selectedCategory === 'all'
    ? QUICK_WORKOUTS
    : QUICK_WORKOUTS.filter(w => w.category === selectedCategory);

  const getDifficultyLabel = (difficulty: string) => {
    switch (difficulty) {
      case 'beginner': return t('workouts.difficulty.beginner');
      case 'intermediate': return t('workouts.difficulty.intermediate');
      case 'advanced': return t('workouts.difficulty.advanced');
      default: return difficulty;
    }
  };

  const getDifficultyColor = (difficulty: string) => {
    switch (difficulty) {
      case 'beginner': return '#10B981';
      case 'intermediate': return '#F59E0B';
      case 'advanced': return '#EF4444';
      default: return '#6B7280';
    }
  };

  const getCategoryColor = (categoryId: string) => {
    const category = CATEGORIES.find(c => c.id === categoryId);
    return category?.color || '#F97316';
  };

  return (
    <View style={[styles.container, { backgroundColor: theme.background }]}>
      {/* Header */}
      <View style={[styles.header, { backgroundColor: theme.headerBackground }]}>
        <TouchableOpacity
          style={styles.backButton}
          onPress={() => router.back()}
        >
          <Ionicons name="arrow-forward" size={24} color={theme.headerText} />
        </TouchableOpacity>
        <View style={styles.headerTitleContainer}>
          <Text style={[styles.headerTitle, { color: theme.headerText }]}>{t('quickWorkout.title')}</Text>
          <Text style={styles.headerSubtitle}>{t('quickWorkout.subtitle')}</Text>
        </View>
      </View>

      <ScrollView style={styles.scrollView} showsVerticalScrollIndicator={false}>
        <View style={styles.content}>
          {/* Category Selection */}
          <View style={styles.categoriesSection}>
            <Text style={styles.sectionTitle}>{t('quickWorkout.categories')}</Text>
            <View style={styles.categoriesGrid}>
              {CATEGORIES.map((category) => (
                <TouchableOpacity
                  key={category.id}
                  style={[
                    styles.categoryCard,
                    selectedCategory === category.id && styles.categoryCardActive,
                    selectedCategory === category.id && { borderColor: category.color },
                  ]}
                  onPress={() => setSelectedCategory(category.id)}
                >
                  <View
                    style={[
                      styles.categoryIcon,
                      { backgroundColor: category.color + '20' },
                    ]}
                  >
                    {category.library === 'MaterialCommunityIcons' ? (
                      <MaterialCommunityIcons
                        name={category.icon as any}
                        size={24}
                        color={category.color}
                      />
                    ) : (
                      <FontAwesome5
                        name={category.icon}
                        size={24}
                        color={category.color}
                      />
                    )}
                  </View>
                  <Text style={styles.categoryName}>{category.name}</Text>
                </TouchableOpacity>
              ))}
            </View>
          </View>

          {/* Quick Start Section */}
          <View style={styles.workoutsSection}>
            <Text style={styles.sectionTitle}>
              {selectedCategory === 'all' ? t('quickWorkout.availableWorkouts') : `${t('quickWorkout.categoryWorkouts')} ${CATEGORIES.find(c => c.id === selectedCategory)?.name}`}
            </Text>

            {filteredWorkouts.length === 0 ? (
              <View style={styles.emptyState}>
                <FontAwesome5 name="dumbbell" size={60} color="#D1D5DB" />
                <Text style={styles.emptyText}>{t('quickWorkout.noWorkouts')}</Text>
                <Text style={styles.emptySubtext}>{t('quickWorkout.selectOther')}</Text>
              </View>
            ) : (
              <View style={styles.workoutsGrid}>
                {filteredWorkouts.map((workout) => (
                  <TouchableOpacity
                    key={workout.id}
                    style={styles.workoutCard}
                    onPress={() => router.push(`/WorkoutPlayerScreen?id=${workout.id}`)}
                  >
                    {/* Workout Icon */}
                    <View
                      style={[
                        styles.workoutIcon,
                        { backgroundColor: getCategoryColor(workout.category) },
                      ]}
                    >
                      {CATEGORIES.find(c => c.id === workout.category)?.library === 'MaterialCommunityIcons' ? (
                        <MaterialCommunityIcons
                          name={(CATEGORIES.find(c => c.id === workout.category)?.icon || 'dumbbell') as any}
                          size={28}
                          color={theme.headerText}
                        />
                      ) : (
                        <FontAwesome5
                          name={CATEGORIES.find(c => c.id === workout.category)?.icon || 'dumbbell'}
                          size={28}
                          color={theme.headerText}
                        />
                      )}
                    </View>

                    {/* Workout Info */}
                    <View style={styles.workoutInfo}>
                      <Text style={styles.workoutTitle} numberOfLines={2}>
                        {workout.title}
                      </Text>
                      <Text style={styles.workoutDescription} numberOfLines={2}>
                        {workout.description}
                      </Text>

                      {/* Meta Info */}
                      <View style={styles.workoutMeta}>
                        <View style={styles.metaItem}>
                          <FontAwesome5 name="clock" size={12} color="#6B7280" />
                          <Text style={styles.metaText}>{workout.duration} דק׳</Text>
                        </View>

                        <View
                          style={[
                            styles.difficultyBadge,
                            { backgroundColor: getDifficultyColor(workout.difficulty) + '20' },
                          ]}
                        >
                          <Text
                            style={[
                              styles.difficultyText,
                              { color: getDifficultyColor(workout.difficulty) },
                            ]}
                          >
                            {getDifficultyLabel(workout.difficulty)}
                          </Text>
                        </View>

                        <View style={styles.xpBadge}>
                          <FontAwesome5 name="star" size={10} color={theme.primary} />
                          <Text style={styles.xpText}>+{workout.xp} XP</Text>
                        </View>
                      </View>
                    </View>

                    {/* Play Button */}
                    <View style={styles.playButton}>
                      <FontAwesome5 name="play" size={16} color={theme.primary} />
                    </View>
                  </TouchableOpacity>
                ))}
              </View>
            )}
          </View>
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
    paddingTop: 50,
    paddingBottom: 20,
    paddingHorizontal: 16,
    flexDirection: 'row',
    alignItems: 'center',
  },
  backButton: {
    width: 40,
    height: 40,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  headerTitleContainer: {
    flex: 1,
  },
  headerTitle: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#FFFFFF',
    marginBottom: 4,
  },
  headerSubtitle: {
    fontSize: 14,
    color: '#FED7AA',
  },
  scrollView: {
    flex: 1,
  },
  content: {
    padding: 16,
    paddingBottom: 40,
  },
  categoriesSection: {
    marginBottom: 24,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#1F2937',
    marginBottom: 16,
  },
  categoriesGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 12,
  },
  categoryCard: {
    width: '30%',
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    padding: 16,
    alignItems: 'center',
    borderWidth: 2,
    borderColor: 'transparent',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  categoryCardActive: {
    borderWidth: 2,
  },
  categoryIcon: {
    width: 50,
    height: 50,
    borderRadius: 25,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 8,
  },
  categoryName: {
    fontSize: 12,
    fontWeight: '600',
    color: '#1F2937',
    textAlign: 'center',
  },
  workoutsSection: {
    marginBottom: 24,
  },
  workoutsGrid: {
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
  workoutIcon: {
    width: 60,
    height: 60,
    borderRadius: 30,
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
    marginBottom: 4,
  },
  workoutDescription: {
    fontSize: 13,
    color: '#6B7280',
    marginBottom: 8,
    lineHeight: 18,
  },
  workoutMeta: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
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
  difficultyBadge: {
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 6,
  },
  difficultyText: {
    fontSize: 11,
    fontWeight: '600',
  },
  xpBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFF7ED',
    paddingHorizontal: 6,
    paddingVertical: 3,
    borderRadius: 6,
    gap: 4,
  },
  xpText: {
    fontSize: 11,
    fontWeight: '600',
    color: '#F97316',
  },
  playButton: {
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
});
