import { useRouter } from 'expo-router';
import { useState } from 'react';
import { ScrollView, StyleSheet, Text, TextInput, TouchableOpacity, View } from 'react-native';
import { FontAwesome5, MaterialCommunityIcons } from '@expo/vector-icons';
import { useTheme } from '../../contexts/ThemeContext';

interface Video {
  id: string;
  title: string;
  category: string;
  difficulty: 'beginner' | 'intermediate' | 'advanced';
  duration: number;
  youtubeId: string;
  description: string;
}

const VIDEOS: Video[] = [
  {
    id: '1',
    title: 'זריקות חופשיות - טכניקה נכונה',
    category: 'shooting',
    difficulty: 'beginner',
    duration: 15,
    youtubeId: 'YbgnlkJPga4',
    description: 'למד את היסודות של זריקות חופשיות מדויקות',
  },
  {
    id: '2',
    title: 'דריבל בסיסי',
    category: 'dribbling',
    difficulty: 'beginner',
    duration: 10,
    youtubeId: 'YbgnlkJPga4',
    description: 'תרגילי כדרור בסיסיים לשיפור השליטה בכדור',
  },
  {
    id: '3',
    title: 'הגנה אישית',
    category: 'defense',
    difficulty: 'intermediate',
    duration: 12,
    youtubeId: 'YbgnlkJPga4',
    description: 'טכניקות הגנה אפקטיביות ומיקום נכון',
  },
  {
    id: '4',
    title: 'זריקות תלת נקודות',
    category: 'shooting',
    difficulty: 'advanced',
    duration: 18,
    youtubeId: 'YbgnlkJPga4',
    description: 'שיפור דיוק מרחק ארוך',
  },
  {
    id: '5',
    title: 'מהלכי תקיפה',
    category: 'offense',
    difficulty: 'intermediate',
    duration: 14,
    youtubeId: 'YbgnlkJPga4',
    description: 'מהלכים יעילים לחדירות לסל',
  },
  {
    id: '6',
    title: 'תרגילי זריזות',
    category: 'conditioning',
    difficulty: 'beginner',
    duration: 20,
    youtubeId: 'YbgnlkJPga4',
    description: 'שיפור מהירות וזריזות במגרש',
  },
];

const CATEGORIES = [
  { id: 'all', name: 'הכל', icon: 'th-large' },
  { id: 'shooting', name: 'זריקות', icon: 'basketball-ball' },
  { id: 'dribbling', name: 'כדרור', icon: 'hand-paper' },
  { id: 'defense', name: 'הגנה', icon: 'shield-alt' },
  { id: 'offense', name: 'התקפה', icon: 'sword', library: 'MaterialCommunityIcons' },
  { id: 'conditioning', name: 'כושר', icon: 'heartbeat' },
];

export default function VideosScreen() {
  const router = useRouter();
  const { theme } = useTheme();
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [searchQuery, setSearchQuery] = useState('');

  const filteredVideos = VIDEOS.filter((video) => {
    const matchesCategory = selectedCategory === 'all' || video.category === selectedCategory;
    const matchesSearch = video.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
                         video.description.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesCategory && matchesSearch;
  });

  const getDifficultyLabel = (difficulty: string) => {
    switch (difficulty) {
      case 'beginner': return 'מתחיל';
      case 'intermediate': return 'ביניים';
      case 'advanced': return 'מתקדם';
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

  return (
    <View style={[styles.container, { backgroundColor: theme.background }]}>
      {/* Header */}
      <View style={[styles.header, { backgroundColor: theme.headerBackground }]}>
        <Text style={[styles.headerTitle, { color: theme.headerText }]}>ספריית וידיאו</Text>
      </View>

      <ScrollView style={styles.scrollView} contentContainerStyle={styles.scrollContent}>
        {/* Search Bar */}
        <View style={styles.searchContainer}>
          <FontAwesome5 name="search" size={16} color="#9CA3AF" />
          <TextInput
            style={styles.searchInput}
            placeholder="חפש אימונים..."
            placeholderTextColor="#9CA3AF"
            value={searchQuery}
            onChangeText={setSearchQuery}
          />
        </View>

        {/* Category Filter */}
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          style={styles.categoriesScroll}
          contentContainerStyle={styles.categoriesContainer}
        >
          {CATEGORIES.map((category) => (
            <TouchableOpacity
              key={category.id}
              style={[
                styles.categoryChip,
                selectedCategory === category.id && styles.categoryChipActive,
              ]}
              onPress={() => setSelectedCategory(category.id)}
            >
              {category.library === 'MaterialCommunityIcons' ? (
                <MaterialCommunityIcons
                  name={category.icon as any}
                  size={14}
                  color={selectedCategory === category.id ? '#FFFFFF' : '#6B7280'}
                />
              ) : (
                <FontAwesome5
                  name={category.icon}
                  size={14}
                  color={selectedCategory === category.id ? '#FFFFFF' : '#6B7280'}
                />
              )}
              <Text
                style={[
                  styles.categoryChipText,
                  selectedCategory === category.id && styles.categoryChipTextActive,
                ]}
              >
                {category.name}
              </Text>
            </TouchableOpacity>
          ))}
        </ScrollView>

        {/* Videos List */}
        <View style={styles.videosGrid}>
          {filteredVideos.length === 0 ? (
            <View style={styles.emptyState}>
              <FontAwesome5 name="video-slash" size={60} color="#D1D5DB" />
              <Text style={styles.emptyText}>לא נמצאו סרטונים</Text>
              <Text style={styles.emptySubtext}>נסה חיפוש אחר או בחר קטגוריה אחרת</Text>
            </View>
          ) : (
            filteredVideos.map((video) => (
              <TouchableOpacity
                key={video.id}
                style={styles.videoCard}
                onPress={() => router.push(`/WorkoutPlayerScreen?id=${video.id}`)}
              >
                {/* Video Thumbnail Placeholder */}
                <View style={styles.videoThumbnail}>
                  <FontAwesome5 name="play-circle" size={40} color="#FFFFFF" />
                  <View style={styles.durationBadge}>
                    <Text style={styles.durationText}>{video.duration} דק׳</Text>
                  </View>
                </View>

                {/* Video Info */}
                <View style={styles.videoInfo}>
                  <Text style={styles.videoTitle} numberOfLines={2}>
                    {video.title}
                  </Text>
                  <Text style={styles.videoDescription} numberOfLines={2}>
                    {video.description}
                  </Text>

                  <View style={styles.videoMeta}>
                    <View
                      style={[
                        styles.difficultyBadge,
                        { backgroundColor: getDifficultyColor(video.difficulty) + '20' },
                      ]}
                    >
                      <Text
                        style={[
                          styles.difficultyText,
                          { color: getDifficultyColor(video.difficulty) },
                        ]}
                      >
                        {getDifficultyLabel(video.difficulty)}
                      </Text>
                    </View>
                    <View style={styles.xpBadge}>
                      <FontAwesome5 name="star" size={10} color="#F97316" />
                      <Text style={styles.xpText}>+50 XP</Text>
                    </View>
                  </View>
                </View>
              </TouchableOpacity>
            ))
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
    paddingTop: 50,
    paddingBottom: 8,
    paddingHorizontal: 16,
  },
  headerTitle: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#FFFFFF',
    marginBottom: 0,
    textAlign: 'right',
  },
  headerSubtitle: {
    fontSize: 14,
    color: '#FED7AA',
  },
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    padding: 16,
    paddingBottom: 100,
  },
  searchContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    paddingHorizontal: 16,
    paddingVertical: 12,
    marginBottom: 16,
    gap: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  searchInput: {
    flex: 1,
    fontSize: 16,
    color: '#1F2937',
  },
  categoriesScroll: {
    marginBottom: 20,
  },
  categoriesContainer: {
    paddingRight: 16,
    gap: 8,
  },
  categoryChip: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 20,
    gap: 6,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 2,
    elevation: 2,
  },
  categoryChipActive: {
    backgroundColor: '#F97316',
  },
  categoryChipText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#6B7280',
  },
  categoryChipTextActive: {
    color: '#FFFFFF',
  },
  videosGrid: {
    gap: 16,
  },
  videoCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    overflow: 'hidden',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  videoThumbnail: {
    height: 180,
    backgroundColor: '#1F2937',
    justifyContent: 'center',
    alignItems: 'center',
    position: 'relative',
  },
  durationBadge: {
    position: 'absolute',
    bottom: 12,
    right: 12,
    backgroundColor: 'rgba(0, 0, 0, 0.8)',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 6,
  },
  durationText: {
    color: '#FFFFFF',
    fontSize: 12,
    fontWeight: '600',
  },
  videoInfo: {
    padding: 16,
  },
  videoTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#1F2937',
    marginBottom: 8,
  },
  videoDescription: {
    fontSize: 14,
    color: '#6B7280',
    marginBottom: 12,
    lineHeight: 20,
  },
  videoMeta: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  difficultyBadge: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 8,
  },
  difficultyText: {
    fontSize: 12,
    fontWeight: '600',
  },
  xpBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFF7ED',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 8,
    gap: 4,
  },
  xpText: {
    fontSize: 12,
    fontWeight: '600',
    color: '#F97316',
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
