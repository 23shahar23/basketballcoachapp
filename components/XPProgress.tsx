import { useEffect, useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { auth } from '../config/firebase';
import {
  calculateLevel,
  getLevelProgress,
  getUserStats,
  getXPForLevel,
  getXPForNextLevel,
} from '../utils/gamification';

type Props = {
  variant?: 'full' | 'compact' | 'minimal';
  onStatsLoaded?: (stats: any) => void;
};

export default function XPProgress({ variant = 'full', onStatsLoaded }: Props) {
  const [stats, setStats] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadStats();
  }, []);

  const loadStats = async () => {
    const user = auth.currentUser;
    if (!user) return;

    try {
      const userStats = await getUserStats(user.uid);
      setStats(userStats);
      if (onStatsLoaded) onStatsLoaded(userStats);
    } catch (error) {
      console.error('Error loading stats:', error);
    } finally {
      setLoading(false);
    }
  };

  if (loading || !stats) {
    return (
      <View style={styles.container}>
        <Text style={styles.loadingText}>טוען...</Text>
      </View>
    );
  }

  const totalXP = stats.xp || 0;
  const currentLevel = stats.level || 1;
  const currentLevelXP = stats.currentLevelXP || 0;
  const progress = getLevelProgress(currentLevel, currentLevelXP);
  const xpForNext = getXPForNextLevel(currentLevel, currentLevelXP);
  const xpNeededForLevel = getXPForLevel(currentLevel);

  if (variant === 'minimal') {
    return (
      <View style={styles.minimalContainer}>
        <Text style={styles.minimalLevel}>רמה {currentLevel}</Text>
      </View>
    );
  }

  if (variant === 'compact') {
    return (
      <View style={styles.compactContainer}>
        <View style={styles.compactHeader}>
          <Text style={styles.compactLevel}>רמה {currentLevel}</Text>
          <Text style={styles.compactXP}>{currentLevelXP}/{xpNeededForLevel} XP</Text>
        </View>
        <View style={styles.progressBarBg}>
          <View style={[styles.progressBarFill, { width: `${progress}%` }]} />
        </View>
      </View>
    );
  }

  // Full variant
  return (
    <View style={styles.fullContainer}>
      <View style={styles.header}>
        <View style={styles.levelBadge}>
          <Text style={styles.levelNumber}>{currentLevel}</Text>
        </View>
        <View style={styles.headerText}>
          <Text style={styles.levelTitle}>רמה {currentLevel}</Text>
          <Text style={styles.xpText}>{currentLevelXP}/{xpNeededForLevel} XP</Text>
        </View>
      </View>

      <View style={styles.progressSection}>
        <View style={styles.progressBarContainer}>
          <View style={styles.progressBarBg}>
            <View
              style={[
                styles.progressBarFill,
                { width: `${progress}%` },
              ]}
            />
          </View>
        </View>
        <Text style={styles.progressText}>
          {xpForNext > 0
            ? `עוד ${xpForNext.toLocaleString()} XP לרמה ${currentLevel + 1}`
            : 'הגעת לרמה המקסימלית! 👑'}
        </Text>
      </View>

      <View style={styles.statsRow}>
        <View style={styles.statItem}>
          <Text style={styles.statValue}>{stats.totalWorkouts || 0}</Text>
          <Text style={styles.statLabel}>אימונים</Text>
        </View>
        <View style={styles.statItem}>
          <Text style={styles.statValue}>{Math.round((stats.totalMinutes || 0) / 60)}</Text>
          <Text style={styles.statLabel}>שעות</Text>
        </View>
        <View style={styles.statItem}>
          <Text style={styles.statValue}>🔥 {stats.currentStreak || 0}</Text>
          <Text style={styles.statLabel}>סטרייק</Text>
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    padding: 16,
  },
  loadingText: {
    textAlign: 'center',
    color: '#999',
  },

  // Minimal variant
  minimalContainer: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  minimalLevel: {
    fontSize: 14,
    fontWeight: '600',
    color: '#f97316',
  },

  // Compact variant
  compactContainer: {
    padding: 12,
    backgroundColor: '#fff',
    borderRadius: 12,
    borderWidth: 2,
    borderColor: '#f0f0f0',
  },
  compactHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  compactLevel: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#f97316',
  },
  compactXP: {
    fontSize: 14,
    fontWeight: '600',
    color: '#666',
  },

  // Full variant
  fullContainer: {
    padding: 16,
    backgroundColor: '#fff',
    borderRadius: 16,
    borderWidth: 2,
    borderColor: '#f97316',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 16,
  },
  levelBadge: {
    width: 60,
    height: 60,
    borderRadius: 30,
    backgroundColor: '#f97316',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
    borderWidth: 3,
    borderColor: '#fff',
    shadowColor: '#f97316',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.3,
    shadowRadius: 4,
    elevation: 4,
  },
  levelNumber: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#fff',
  },
  headerText: {
    flex: 1,
  },
  levelTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#333',
  },
  xpText: {
    fontSize: 16,
    color: '#666',
    marginTop: 2,
  },
  progressSection: {
    marginBottom: 16,
  },
  progressBarContainer: {
    marginBottom: 8,
  },
  progressBarBg: {
    height: 12,
    backgroundColor: '#f0f0f0',
    borderRadius: 6,
    overflow: 'hidden',
  },
  progressBarFill: {
    height: '100%',
    backgroundColor: '#f97316',
    borderRadius: 6,
  },
  progressText: {
    fontSize: 14,
    color: '#666',
    textAlign: 'center',
  },
  statsRow: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    borderTopWidth: 1,
    borderTopColor: '#f0f0f0',
    paddingTop: 16,
  },
  statItem: {
    alignItems: 'center',
  },
  statValue: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#f97316',
    marginBottom: 4,
  },
  statLabel: {
    fontSize: 12,
    color: '#666',
  },
});
