import { useRouter } from 'expo-router';
import { collection, getDocs, orderBy, query } from 'firebase/firestore';
import { useEffect, useState, useCallback } from 'react';
import { useFocusEffect } from '@react-navigation/native';
import { ScrollView, StyleSheet, Text, TouchableOpacity, View, ActivityIndicator } from 'react-native';
import { FontAwesome5, Ionicons } from '@expo/vector-icons';
import { useTranslation } from 'react-i18next';
import { auth, db } from '../config/firebase';
import { useTheme } from '../contexts/ThemeContext';

interface Game {
  id: string;
  title: string;
  date: string;
  time: string;
  myScore: number;
  opponentScore: number;
  points: number;
  fieldGoalsMade: number;
  fieldGoalsAttempted: number;
  threePointersMade: number;
  threePointersAttempted: number;
  freeThrowsMade: number;
  freeThrowsAttempted: number;
  reboundsTotal: number;
  reboundsOffensive?: number;
  reboundsDefensive?: number;
  assists: number;
  steals: number;
  blocks: number;
  turnovers: number;
  minutesPlayed: number;
  notes?: string;
}

export default function GamesScreen() {
  const router = useRouter();
  const { theme } = useTheme();
  const { t } = useTranslation();
  const user = auth.currentUser;

  const [games, setGames] = useState<Game[]>([]);
  const [loading, setLoading] = useState(true);

  // Reload data every time the screen comes into focus
  useFocusEffect(
    useCallback(() => {
      if (user) {
        loadGames();
      }
    }, [user])
  );

  const loadGames = async () => {
  if (!user) return;

    try {
      const gamesRef = collection(db, 'users', user.uid, 'games');
      const q = query(gamesRef, orderBy('date', 'desc'));
      const querySnapshot = await getDocs(q);
      
      const loadedGames: Game[] = [];
      querySnapshot.forEach((doc) => {
        loadedGames.push({ id: doc.id, ...doc.data() } as Game);
      });
      
      setGames(loadedGames);
    } catch (error) {
      console.error('Error loading games:', error);
    } finally {
      setLoading(false);
    }
  };

  const calculateFGPercentage = (made: number, attempted: number) => {
    if (attempted === 0) return 0;
    return Math.round((made / attempted) * 100);
  };

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('he-IL', { day: '2-digit', month: '2-digit', year: 'numeric' });
  };

  if (loading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color={theme.primary} />
      </View>
    );
  }

  return (
    <View style={[styles.container, { backgroundColor: theme.background }]}>
      {/* Header */}
      <View style={[styles.header, { backgroundColor: theme.headerBackground }]}>
        <TouchableOpacity style={styles.backButton} onPress={() => router.back()}>
          <Ionicons name="arrow-back" size={24} color={theme.headerText} />
        </TouchableOpacity>
        <Text style={[styles.headerTitle, { color: theme.headerText }]}>{t('games.title')}</Text>
        <View style={styles.headerSpacer} />
      </View>

      <ScrollView style={styles.scrollView} contentContainerStyle={styles.scrollContent}>
        {/* Summary Card */}
        <View style={styles.summaryCard}>
          <FontAwesome5 name="basketball-ball" size={20} color={theme.primary} />
          <Text style={styles.summaryText}>{games.length} {t('games.gamesCount')}</Text>
        </View>

        {games.length === 0 ? (
          <View style={styles.emptyCard}>
            <FontAwesome5 name="basketball-ball" size={60} color="#D1D5DB" />
            <Text style={styles.emptyText}>{t('games.noGames')}</Text>
            <Text style={styles.emptySubtext}>{t('games.clickToAdd')}</Text>
          </View>
        ) : (
          games.map((game) => {
            const won = game.myScore > game.opponentScore;
            const fgPercent = calculateFGPercentage(game.fieldGoalsMade, game.fieldGoalsAttempted);

            return (
              <TouchableOpacity
                key={game.id}
                style={styles.gameCard}
                onPress={() => router.push(`/GameDetailsScreen?id=${game.id}`)}
              >
                {/* Header */}
                <View style={styles.cardHeader}>
                  <View style={styles.cardTitleRow}>
                    <FontAwesome5 name="basketball-ball" size={18} color={theme.primary} />
                    <Text style={styles.gameTitle}>{game.title}</Text>
                  </View>
                  <View style={[styles.resultBadge, won ? styles.winBadge : styles.lossBadge]}>
                    <Text style={[styles.resultText, won ? styles.winText : styles.lossText]}>
                      {won ? t('games.win') : t('games.loss')}
                    </Text>
                  </View>
                </View>

                {/* Date & Time */}
                <View style={styles.gameDateRow}>
                  <View style={styles.dateItem}>
                    <FontAwesome5 name="calendar" size={12} color="#6B7280" />
                    <Text style={styles.gameDate}>{formatDate(game.date)}</Text>
                  </View>
                  <View style={styles.dateItem}>
                    <FontAwesome5 name="clock" size={12} color="#6B7280" />
                    <Text style={styles.gameTime}>{game.time}</Text>
                  </View>
                </View>

                {/* Score */}
                <View style={styles.scoreRow}>
                  <View style={styles.scoreBox}>
                    <Text style={styles.scoreLabel}>{t('games.us')}</Text>
                    <Text style={[styles.scoreValue, won && styles.winScore]}>{game.myScore}</Text>
                  </View>
                  <Text style={styles.scoreDivider}>-</Text>
                  <View style={styles.scoreBox}>
                    <Text style={styles.scoreLabel}>{t('games.opponent')}</Text>
                    <Text style={[styles.scoreValue, !won && styles.lossScore]}>{game.opponentScore}</Text>
                  </View>
                </View>

                {/* Quick Stats */}
                <View style={styles.quickStats}>
                  <View style={styles.statItem}>
                    <Text style={styles.statValue}>{game.points}</Text>
                    <Text style={styles.statLabel}>{t('games.points')}</Text>
                  </View>
                  <View style={styles.statDivider} />
                  <View style={styles.statItem}>
                    <Text style={styles.statValue}>{fgPercent}%</Text>
                    <Text style={styles.statLabel}>FG%</Text>
                  </View>
                  <View style={styles.statDivider} />
                  <View style={styles.statItem}>
                    <Text style={styles.statValue}>{game.reboundsTotal}</Text>
                    <Text style={styles.statLabel}>{t('games.rebounds')}</Text>
                  </View>
                  <View style={styles.statDivider} />
                  <View style={styles.statItem}>
                    <Text style={styles.statValue}>{game.assists}</Text>
                    <Text style={styles.statLabel}>{t('games.assists')}</Text>
                  </View>
                </View>
              </TouchableOpacity>
            );
          })
        )}
      </ScrollView>

      {/* Add Button */}
      {games.length < 30 && (
        <View style={styles.buttonContainer}>
          <TouchableOpacity
            style={styles.addButton}
            onPress={() => router.push('/AddGameScreen')}
          >
            <FontAwesome5 name="plus" size={16} color={theme.headerText} />
            <Text style={styles.addButtonText}>{t('games.addGame')}</Text>
          </TouchableOpacity>
        </View>
      )}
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
    paddingBottom: 100,
  },
  summaryCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    padding: 16,
    marginBottom: 16,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  summaryText: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#1F2937',
  },
  emptyCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    padding: 40,
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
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
  gameCard: {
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
  cardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  cardTitleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    flex: 1,
  },
  gameTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#1F2937',
  },
  resultBadge: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 12,
  },
  winBadge: {
    backgroundColor: '#D1FAE5',
  },
  lossBadge: {
    backgroundColor: '#FEE2E2',
  },
  resultText: {
    fontSize: 12,
    fontWeight: '600',
  },
  winText: {
    color: '#10B981',
  },
  lossText: {
    color: '#EF4444',
  },
  gameDateRow: {
    flexDirection: 'row',
    gap: 16,
    marginBottom: 12,
  },
  dateItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  gameDate: {
    fontSize: 13,
    color: '#6B7280',
  },
  gameTime: {
    fontSize: 13,
    color: '#6B7280',
  },
  scoreRow: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 12,
    paddingVertical: 16,
    backgroundColor: '#FFF7ED',
    borderRadius: 12,
  },
  scoreBox: {
    alignItems: 'center',
  },
  scoreLabel: {
    fontSize: 12,
    color: '#6B7280',
    marginBottom: 4,
    fontWeight: '600',
  },
  scoreValue: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#1F2937',
  },
  winScore: {
    color: '#10B981',
  },
  lossScore: {
    color: '#EF4444',
  },
  scoreDivider: {
    fontSize: 24,
    color: '#F97316',
    marginHorizontal: 20,
    fontWeight: 'bold',
  },
  quickStats: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    alignItems: 'center',
    paddingTop: 12,
    borderTopWidth: 1,
    borderTopColor: '#E5E7EB',
  },
  statItem: {
    alignItems: 'center',
  },
  statDivider: {
    width: 1,
    height: 30,
    backgroundColor: '#E5E7EB',
  },
  statValue: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#F97316',
    marginBottom: 4,
  },
  statLabel: {
    fontSize: 11,
    color: '#6B7280',
    fontWeight: '600',
  },
  buttonContainer: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    padding: 16,
    backgroundColor: '#F3F4F6',
  },
  addButton: {
    backgroundColor: '#F97316',
    paddingVertical: 16,
    borderRadius: 12,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  addButtonText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: 'bold',
  },
});