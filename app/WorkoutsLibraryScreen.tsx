import { useRouter } from 'expo-router';
import { useState } from 'react';
import {
  Dimensions,
  Image,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import { useTranslation } from 'react-i18next';

const { width } = Dimensions.get('window');
const cardWidth = (width - 48) / 2;

// Mock workout data - In production, this would come from Firestore
const MOCK_WORKOUTS = [
  {
    id: '1',
    title: 'זריקות חופשיות - טכניקה',
    category: 'shooting',
    difficulty: 'beginner',
    duration: 15,
    xp: 40,
    thumbnail: require('../assets/images/basketball-hero.jpg'),
    completed: false,
    rating: 4.8,
  },
  {
    id: '2',
    title: 'דריבל בסיסי',
    category: 'dribbling',
    difficulty: 'beginner',
    duration: 10,
    xp: 30,
    thumbnail: require('../assets/images/basketball-hero.jpg'),
    completed: true,
    rating: 4.9,
  },
  {
    id: '3',
    title: 'הגנה - רגלי סנונית',
    category: 'defense',
    difficulty: 'intermediate',
    duration: 20,
    xp: 60,
    thumbnail: require('../assets/images/basketball-hero.jpg'),
    completed: false,
    rating: 4.7,
  },
  {
    id: '4',
    title: 'כושר כללי - קרדיו',
    category: 'fitness',
    difficulty: 'beginner',
    duration: 25,
    xp: 70,
    thumbnail: require('../assets/images/basketball-hero.jpg'),
    completed: false,
    rating: 4.6,
  },
  {
    id: '5',
    title: 'זריקות תלת נקודות',
    category: 'shooting',
    difficulty: 'advanced',
    duration: 20,
    xp: 90,
    thumbnail: require('../assets/images/basketball-hero.jpg'),
    completed: false,
    rating: 4.9,
  },
  {
    id: '6',
    title: 'דריבל מתקדם - קרוסאובר',
    category: 'dribbling',
    difficulty: 'advanced',
    duration: 18,
    xp: 85,
    thumbnail: require('../assets/images/basketball-hero.jpg'),
    completed: false,
    rating: 4.8,
  },
  {
    id: '7',
    title: 'טכניקת מסירות',
    category: 'technique',
    difficulty: 'beginner',
    duration: 12,
    xp: 35,
    thumbnail: require('../assets/images/basketball-hero.jpg'),
    completed: true,
    rating: 4.5,
  },
  {
    id: '8',
    title: 'הגנה על pick and roll',
    category: 'defense',
    difficulty: 'advanced',
    duration: 22,
    xp: 95,
    thumbnail: require('../assets/images/basketball-hero.jpg'),
    completed: false,
    rating: 4.9,
  },
];

type Category = 'all' | 'dribbling' | 'shooting' | 'defense' | 'fitness' | 'technique';
type Difficulty = 'all' | 'beginner' | 'intermediate' | 'advanced';
type SortBy = 'recommended' | 'newest' | 'popular' | 'shortest';

export default function WorkoutsLibraryScreen() {
  const { t } = useTranslation();
  const router = useRouter();
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<Category>('all');
  const [selectedDifficulty, setSelectedDifficulty] = useState<Difficulty>('all');
  const [sortBy, setSortBy] = useState<SortBy>('recommended');
  const [showFilters, setShowFilters] = useState(false);

  const categories = [
    { key: 'all' as Category, label: t('workouts.categories.all'), icon: '🏀' },
    { key: 'dribbling' as Category, label: t('workouts.categories.dribbling'), icon: '🏀' },
    { key: 'shooting' as Category, label: t('workouts.categories.shooting'), icon: '🎯' },
    { key: 'defense' as Category, label: t('workouts.categories.defense'), icon: '🛡️' },
    { key: 'fitness' as Category, label: t('workouts.categories.fitness'), icon: '💪' },
    { key: 'technique' as Category, label: t('workouts.categories.technique'), icon: '⚙️' },
  ];

  const difficultyColors = {
    beginner: { color: '#22c55e', label: t('workouts.difficulty.beginner') },
    intermediate: { color: '#eab308', label: t('workouts.difficulty.intermediate') },
    advanced: { color: '#ef4444', label: t('workouts.difficulty.advanced') },
  };

  // Filter and sort workouts
  const filteredWorkouts = MOCK_WORKOUTS.filter((workout) => {
    const matchesSearch =
      searchQuery === '' || workout.title.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesCategory = selectedCategory === 'all' || workout.category === selectedCategory;
    const matchesDifficulty =
      selectedDifficulty === 'all' || workout.difficulty === selectedDifficulty;

    return matchesSearch && matchesCategory && matchesDifficulty;
  }).sort((a, b) => {
    if (sortBy === 'shortest') return a.duration - b.duration;
    if (sortBy === 'popular') return b.rating - a.rating;
    return 0; // recommended/newest
  });

  const getDifficultyBadge = (difficulty: string) => {
    return difficultyColors[difficulty as keyof typeof difficultyColors];
  };

  return (
    <View style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <Text style={styles.headerTitle}>{t('workouts.title')}</Text>
        <TouchableOpacity
          style={styles.filterButton}
          onPress={() => setShowFilters(!showFilters)}
        >
          <Text style={styles.filterIcon}>⚙️</Text>
        </TouchableOpacity>
      </View>

      {/* Search Bar */}
      <View style={styles.searchContainer}>
        <TextInput
          style={styles.searchInput}
          placeholder={t('workouts.search')}
          value={searchQuery}
          onChangeText={setSearchQuery}
        />
        <Text style={styles.searchIcon}>🔍</Text>
      </View>

      {/* Categories Horizontal Scroll */}
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        style={styles.categoriesContainer}
        contentContainerStyle={styles.categoriesContent}
      >
        {categories.map((cat) => (
          <TouchableOpacity
            key={cat.key}
            style={[
              styles.categoryChip,
              selectedCategory === cat.key && styles.categoryChipSelected,
            ]}
            onPress={() => setSelectedCategory(cat.key)}
          >
            <Text style={styles.categoryIcon}>{cat.icon}</Text>
            <Text
              style={[
                styles.categoryLabel,
                selectedCategory === cat.key && styles.categoryLabelSelected,
              ]}
            >
              {cat.label}
            </Text>
          </TouchableOpacity>
        ))}
      </ScrollView>

      {/* Filters Panel */}
      {showFilters && (
        <View style={styles.filtersPanel}>
          <View style={styles.filterSection}>
            <Text style={styles.filterTitle}>{t('workouts.difficulty.title')}</Text>
            <View style={styles.filterOptions}>
              {(['all', 'beginner', 'intermediate', 'advanced'] as Difficulty[]).map((diff) => (
                <TouchableOpacity
                  key={diff}
                  style={[
                    styles.filterChip,
                    selectedDifficulty === diff && styles.filterChipSelected,
                  ]}
                  onPress={() => setSelectedDifficulty(diff)}
                >
                  <Text style={styles.filterChipText}>
                    {diff === 'all' ? t('workouts.difficulty.all') : difficultyColors[diff as keyof typeof difficultyColors]?.label}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>
          </View>

          <View style={styles.filterSection}>
            <Text style={styles.filterTitle}>{t('workouts.sortBy.title')}</Text>
            <View style={styles.filterOptions}>
              {[
                { key: 'recommended' as SortBy, label: t('workouts.sortBy.recommended') },
                { key: 'newest' as SortBy, label: t('workouts.sortBy.newest') },
                { key: 'popular' as SortBy, label: t('workouts.sortBy.popular') },
                { key: 'shortest' as SortBy, label: t('workouts.sortBy.shortest') },
              ].map((sort) => (
                <TouchableOpacity
                  key={sort.key}
                  style={[styles.filterChip, sortBy === sort.key && styles.filterChipSelected]}
                  onPress={() => setSortBy(sort.key)}
                >
                  <Text style={styles.filterChipText}>{sort.label}</Text>
                </TouchableOpacity>
              ))}
            </View>
          </View>
        </View>
      )}

      {/* Workouts Grid */}
      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={styles.gridContainer}
        showsVerticalScrollIndicator={false}
      >
        {filteredWorkouts.map((workout) => {
          const diffBadge = getDifficultyBadge(workout.difficulty);
          return (
            <TouchableOpacity
              key={workout.id}
              style={styles.workoutCard}
              onPress={() => router.push(`/WorkoutDetailScreen?id=${workout.id}`)}
              activeOpacity={0.9}
            >
              <View style={styles.cardImageContainer}>
                <Image source={workout.thumbnail} style={styles.cardImage} />
                {workout.completed && (
                  <View style={styles.completedBadge}>
                    <Text style={styles.completedIcon}>✅</Text>
                  </View>
                )}
              </View>

              <View style={styles.cardContent}>
                <Text style={styles.cardTitle} numberOfLines={2}>
                  {workout.title}
                </Text>

                <View style={styles.cardMeta}>
                  <View style={[styles.difficultyBadge, { backgroundColor: diffBadge.color }]}>
                    <Text style={styles.difficultyText}>{diffBadge.label}</Text>
                  </View>
                </View>

                <View style={styles.cardFooter}>
                  <View style={styles.cardStat}>
                    <Text style={styles.statIcon}>⏱️</Text>
                    <Text style={styles.statText}>{workout.duration} דק׳</Text>
                  </View>
                  <View style={styles.cardStat}>
                    <Text style={styles.statIcon}>⭐</Text>
                    <Text style={styles.statText}>+{workout.xp} XP</Text>
                  </View>
                </View>

                <View style={styles.ratingContainer}>
                  <Text style={styles.ratingText}>{'⭐'.repeat(Math.round(workout.rating))}</Text>
                  <Text style={styles.ratingValue}>{workout.rating}</Text>
                </View>
              </View>
            </TouchableOpacity>
          );
        })}
      </ScrollView>

      {/* Results count */}
      <View style={styles.resultsBar}>
        <Text style={styles.resultsText}>{t('workouts.resultsCount', { count: filteredWorkouts.length })}</Text>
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
  headerTitle: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#fff',
  },
  filterButton: {
    padding: 8,
  },
  filterIcon: {
    fontSize: 24,
  },
  searchContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 12,
    backgroundColor: '#f8f8f8',
  },
  searchInput: {
    flex: 1,
    backgroundColor: '#fff',
    borderRadius: 12,
    paddingHorizontal: 16,
    paddingVertical: 12,
    fontSize: 16,
    borderWidth: 2,
    borderColor: '#f0f0f0',
    textAlign: 'right',
  },
  searchIcon: {
    fontSize: 20,
    marginLeft: 12,
  },
  categoriesContainer: {
    maxHeight: 60,
    backgroundColor: '#f8f8f8',
  },
  categoriesContent: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    gap: 8,
  },
  categoryChip: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 8,
    backgroundColor: '#fff',
    borderRadius: 20,
    borderWidth: 2,
    borderColor: '#f0f0f0',
    marginRight: 8,
  },
  categoryChipSelected: {
    backgroundColor: '#f97316',
    borderColor: '#f97316',
  },
  categoryIcon: {
    fontSize: 16,
    marginRight: 6,
  },
  categoryLabel: {
    fontSize: 14,
    fontWeight: '600',
    color: '#666',
  },
  categoryLabelSelected: {
    color: '#fff',
  },
  filtersPanel: {
    backgroundColor: '#f8f8f8',
    padding: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#e0e0e0',
  },
  filterSection: {
    marginBottom: 16,
  },
  filterTitle: {
    fontSize: 14,
    fontWeight: '600',
    color: '#333',
    marginBottom: 8,
    textAlign: 'right',
  },
  filterOptions: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  filterChip: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    backgroundColor: '#fff',
    borderRadius: 16,
    borderWidth: 1,
    borderColor: '#ddd',
  },
  filterChipSelected: {
    backgroundColor: '#f97316',
    borderColor: '#f97316',
  },
  filterChipText: {
    fontSize: 12,
    color: '#666',
  },
  scrollView: {
    flex: 1,
  },
  gridContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    padding: 16,
    gap: 16,
    paddingBottom: 80,
  },
  workoutCard: {
    width: cardWidth,
    backgroundColor: '#fff',
    borderRadius: 12,
    overflow: 'hidden',
    borderWidth: 2,
    borderColor: '#f0f0f0',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  cardImageContainer: {
    width: '100%',
    height: cardWidth * 0.75,
    position: 'relative',
  },
  cardImage: {
    width: '100%',
    height: '100%',
  },
  completedBadge: {
    position: 'absolute',
    top: 8,
    right: 8,
    backgroundColor: 'rgba(255, 255, 255, 0.9)',
    borderRadius: 16,
    padding: 4,
  },
  completedIcon: {
    fontSize: 20,
  },
  cardContent: {
    padding: 12,
  },
  cardTitle: {
    fontSize: 14,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 8,
    textAlign: 'right',
    minHeight: 36,
  },
  cardMeta: {
    marginBottom: 8,
  },
  difficultyBadge: {
    alignSelf: 'flex-start',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 8,
  },
  difficultyText: {
    fontSize: 10,
    fontWeight: 'bold',
    color: '#fff',
  },
  cardFooter: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 8,
  },
  cardStat: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  statIcon: {
    fontSize: 14,
  },
  statText: {
    fontSize: 12,
    fontWeight: '600',
    color: '#666',
  },
  ratingContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    borderTopWidth: 1,
    borderTopColor: '#f0f0f0',
    paddingTop: 8,
  },
  ratingText: {
    fontSize: 12,
  },
  ratingValue: {
    fontSize: 12,
    fontWeight: '600',
    color: '#666',
  },
  resultsBar: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    backgroundColor: '#f97316',
    padding: 12,
    alignItems: 'center',
  },
  resultsText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#fff',
  },
});
