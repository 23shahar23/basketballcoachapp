import { View, Text, StyleSheet, ScrollView, TouchableOpacity, RefreshControl, ActivityIndicator } from 'react-native';
import { useState, useEffect } from 'react';
import { FontAwesome5 } from '@expo/vector-icons';
import { useTranslation } from 'react-i18next';
import { useRouter } from 'expo-router';
import { auth, db } from '../../config/firebase';
import { collection, query, where, getDocs, doc, getDoc } from 'firebase/firestore';

interface Player {
  id: string;
  name: string;
  email: string;
  xp: number;
  level: number;
  streak: number;
  joinedAt: string;
}

export default function CoachPlayersScreen() {
  const { t } = useTranslation();
  const router = useRouter();
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [players, setPlayers] = useState<Player[]>([]);
  const [teamId, setTeamId] = useState<string>('');

  useEffect(() => {
    loadPlayers();
  }, []);

  const loadPlayers = async () => {
    try {
      const user = auth.currentUser;
      if (!user) return;

      // Get coach's team ID
      const coachDoc = await getDoc(doc(db, 'users', user.uid));
      if (!coachDoc.exists()) return;

      const coachData = coachDoc.data();
      const coachTeamId = coachData.teamId || user.uid;
      setTeamId(coachTeamId);

      console.log('🔍 Coach TeamID:', coachTeamId);
      console.log('🔍 Coach UID:', user.uid);

      // Query players who belong to this team
      const playersQuery = query(
        collection(db, 'users'),
        where('role', '==', 'player'),
        where('teamId', '==', coachTeamId)
      );

      const playersSnapshot = await getDocs(playersQuery);
      console.log('🔍 Found players:', playersSnapshot.size);

      const playersList: Player[] = [];

      playersSnapshot.forEach((doc) => {
        console.log('🔍 Player data:', doc.id, doc.data());
        const data = doc.data();
        playersList.push({
          id: doc.id,
          name: data.name || data.email || 'Unknown Player',
          email: data.email || '',
          xp: data.xp || 0,
          level: data.level || 1,
          streak: data.currentStreak || 0,
          joinedAt: data.joinedAt || data.createdAt || '',
        });
      });

      // Sort by XP descending
      playersList.sort((a, b) => b.xp - a.xp);

      setPlayers(playersList);
    } catch (error) {
      console.error('Error loading players:', error);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  const onRefresh = () => {
    setRefreshing(true);
    loadPlayers();
  };

  const handleInvitePlayers = () => {
    router.push('/TeamManagementScreen');
  };

  if (loading) {
    return (
      <View style={styles.container}>
        <View style={styles.header}>
          <Text style={styles.headerTitle}>{t('coach.players.title')}</Text>
          <TouchableOpacity style={styles.addButton} onPress={handleInvitePlayers}>
            <FontAwesome5 name="user-plus" size={20} color="#FFFFFF" />
          </TouchableOpacity>
        </View>
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color="#F97316" />
        </View>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <Text style={styles.headerTitle}>{t('coach.players.title')}</Text>
        <TouchableOpacity style={styles.addButton} onPress={handleInvitePlayers}>
          <FontAwesome5 name="user-plus" size={20} color="#FFFFFF" />
        </TouchableOpacity>
      </View>

      <ScrollView
        style={styles.scrollView}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor="#F97316" />
        }
      >
        {players.length === 0 ? (
          /* Empty State */
          <View style={styles.emptyState}>
            <FontAwesome5 name="users" size={64} color="#D1D5DB" />
            <Text style={styles.emptyTitle}>{t('coach.players.noPlayers')}</Text>
            <Text style={styles.emptySubtitle}>{t('coach.players.noPlayersDesc')}</Text>

            <TouchableOpacity style={styles.inviteButton} onPress={handleInvitePlayers}>
              <FontAwesome5 name="share-alt" size={18} color="#FFFFFF" />
              <Text style={styles.inviteButtonText}>{t('coach.players.invitePlayers')}</Text>
            </TouchableOpacity>
          </View>
        ) : (
          /* Player List */
          <View style={styles.playersList}>
            {/* Team Summary */}
            <View style={styles.summaryCard}>
              <View style={styles.summaryItem}>
                <FontAwesome5 name="users" size={20} color="#F97316" />
                <Text style={styles.summaryValue}>{players.length}</Text>
                <Text style={styles.summaryLabel}>{t('coach.players.totalPlayers')}</Text>
              </View>
              <View style={styles.summaryDivider} />
              <View style={styles.summaryItem}>
                <FontAwesome5 name="star" size={20} color="#F59E0B" />
                <Text style={styles.summaryValue}>
                  {players.reduce((sum, p) => sum + p.xp, 0).toLocaleString()}
                </Text>
                <Text style={styles.summaryLabel}>{t('coach.players.teamXP')}</Text>
              </View>
            </View>

            {/* Players */}
            {players.map((player, index) => (
              <TouchableOpacity key={player.id} style={styles.playerCard}>
                <View style={styles.playerRank}>
                  <Text style={styles.rankNumber}>#{index + 1}</Text>
                </View>

                <View style={styles.playerAvatar}>
                  <FontAwesome5 name="user" size={24} color="#F97316" />
                </View>

                <View style={styles.playerInfo}>
                  <Text style={styles.playerName}>{player.name}</Text>
                  <View style={styles.playerStats}>
                    <View style={styles.statBadge}>
                      <FontAwesome5 name="level-up-alt" size={12} color="#6B7280" />
                      <Text style={styles.statBadgeText}>LVL {player.level}</Text>
                    </View>
                    <View style={styles.statBadge}>
                      <FontAwesome5 name="fire" size={12} color="#F97316" />
                      <Text style={styles.statBadgeText}>{player.streak} days</Text>
                    </View>
                  </View>
                </View>

                <View style={styles.playerXP}>
                  <FontAwesome5 name="star" size={16} color="#F59E0B" />
                  <Text style={styles.xpValue}>{player.xp.toLocaleString()}</Text>
                </View>

                <FontAwesome5 name="chevron-left" size={16} color="#9CA3AF" />
              </TouchableOpacity>
            ))}
          </View>
        )}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F9FAFB',
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  header: {
    backgroundColor: '#FFFFFF',
    padding: 20,
    paddingTop: 60,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    borderBottomWidth: 1,
    borderBottomColor: '#E5E7EB',
  },
  headerTitle: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#1F2937',
  },
  addButton: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: '#F97316',
    justifyContent: 'center',
    alignItems: 'center',
  },
  scrollView: {
    flex: 1,
  },
  emptyState: {
    alignItems: 'center',
    paddingVertical: 80,
    paddingHorizontal: 40,
  },
  emptyTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#1F2937',
    marginTop: 24,
    marginBottom: 8,
  },
  emptySubtitle: {
    fontSize: 15,
    color: '#6B7280',
    textAlign: 'center',
    lineHeight: 22,
    marginBottom: 32,
  },
  inviteButton: {
    flexDirection: 'row',
    backgroundColor: '#F97316',
    paddingHorizontal: 24,
    paddingVertical: 14,
    borderRadius: 12,
    alignItems: 'center',
    gap: 10,
  },
  inviteButtonText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '600',
  },
  playersList: {
    padding: 16,
  },
  summaryCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    padding: 20,
    marginBottom: 16,
    flexDirection: 'row',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 3,
  },
  summaryItem: {
    flex: 1,
    alignItems: 'center',
    gap: 8,
  },
  summaryValue: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#1F2937',
  },
  summaryLabel: {
    fontSize: 13,
    color: '#6B7280',
  },
  summaryDivider: {
    width: 1,
    backgroundColor: '#E5E7EB',
    marginHorizontal: 16,
  },
  playerCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    padding: 16,
    marginBottom: 12,
    flexDirection: 'row',
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 4,
    elevation: 2,
  },
  playerRank: {
    width: 40,
    alignItems: 'center',
  },
  rankNumber: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#6B7280',
  },
  playerAvatar: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: '#FFF7ED',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  playerInfo: {
    flex: 1,
  },
  playerName: {
    fontSize: 16,
    fontWeight: '600',
    color: '#1F2937',
    marginBottom: 6,
  },
  playerStats: {
    flexDirection: 'row',
    gap: 8,
  },
  statBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#F3F4F6',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 6,
    gap: 4,
  },
  statBadgeText: {
    fontSize: 12,
    color: '#6B7280',
    fontWeight: '500',
  },
  playerXP: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginRight: 12,
  },
  xpValue: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#F59E0B',
  },
});
