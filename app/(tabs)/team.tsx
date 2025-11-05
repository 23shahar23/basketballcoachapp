import { useRouter } from 'expo-router';
import { ScrollView, StyleSheet, Text, TextInput, TouchableOpacity, View, Alert, RefreshControl, ActivityIndicator } from 'react-native';
import { FontAwesome5 } from '@expo/vector-icons';
import { useState, useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import { auth, db } from '../../config/firebase';
import { doc, getDoc, updateDoc, query, collection, where, getDocs, orderBy, limit, writeBatch, arrayUnion } from 'firebase/firestore';
import { useTheme } from '../../contexts/ThemeContext';

interface TeamData {
  teamName: string;
  coachName: string;
  coachId: string;
  ageGroup?: string;
  season?: string;
}

interface ScheduleEvent {
  id: string;
  type: 'practice' | 'game';
  title: string;
  date: Date;
  time: string;
  location: string;
  opponent?: string;
}

interface CoachMessage {
  id: string;
  title: string;
  content: string;
  sentAt: Date;
}

interface Challenge {
  id: string;
  title: string;
  description: string;
  goalType: 'workouts' | 'xp' | 'coach_mission';
  goalCount: number;
  xpReward: number;
  endDate: Date;
  completedBy: string[];
  winnerLimit?: number;
}

export default function TeamScreen() {
  const router = useRouter();
  const { t } = useTranslation();
  const { theme } = useTheme();
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [hasTeam, setHasTeam] = useState(false);
  const [teamData, setTeamData] = useState<TeamData | null>(null);
  const [teamCode, setTeamCode] = useState('');
  const [joiningTeam, setJoiningTeam] = useState(false);
  const [upcomingEvents, setUpcomingEvents] = useState<ScheduleEvent[]>([]);
  const [recentMessages, setRecentMessages] = useState<CoachMessage[]>([]);
  const [loadingEvents, setLoadingEvents] = useState(false);
  const [activeChallenge, setActiveChallenge] = useState<Challenge | null>(null);
  const [playerProgress, setPlayerProgress] = useState<{workouts: number, xp: number}>({workouts: 0, xp: 0});

  useEffect(() => {
    loadTeamData();
  }, []);

  const loadTeamData = async () => {
    try {
      const user = auth.currentUser;
      if (!user) return;

      const userDoc = await getDoc(doc(db, 'users', user.uid));
      if (userDoc.exists()) {
        const userData = userDoc.data();

        if (userData.teamId && userData.coachId) {
          // Player has a team - load team data
          const coachDoc = await getDoc(doc(db, 'users', userData.coachId));
          if (coachDoc.exists()) {
            const coachData = coachDoc.data();
            setTeamData({
              teamName: coachData.teamName || 'My Team',
              coachName: coachData.name || 'Coach',
              coachId: userData.coachId,
              ageGroup: coachData.ageGroup,
              season: coachData.season,
            });
            setHasTeam(true);

            // Load coach events and messages
            await loadCoachData(userData.coachId);

            // Mark everything as read after loading
            const user = auth.currentUser;
            if (user) {
              await markItemsAsRead(userData.coachId, user.uid);
            }
          }
        } else {
          setHasTeam(false);
        }
      }
    } catch (error) {
      console.error('Error loading team data:', error);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  const markItemsAsRead = async (coachId: string, userId: string) => {
    try {
      // Mark all messages as read
      const messagesRef = collection(db, 'coaches', coachId, 'messages');
      const messagesSnapshot = await getDocs(messagesRef);

      const batch = writeBatch(db);
      messagesSnapshot.forEach((messageDoc) => {
        const data = messageDoc.data();
        if (!data.readBy?.includes(userId)) {
          batch.update(messageDoc.ref, {
            readBy: arrayUnion(userId),
          });
        }
      });

      // Mark all challenges as seen
      const challengesRef = collection(db, 'coaches', coachId, 'challenges');
      const challengesSnapshot = await getDocs(query(challengesRef, where('active', '==', true)));

      challengesSnapshot.forEach((challengeDoc) => {
        const data = challengeDoc.data();
        if (!data.seenBy?.includes(userId)) {
          batch.update(challengeDoc.ref, {
            seenBy: arrayUnion(userId),
          });
        }
      });

      await batch.commit();
    } catch (error) {
      console.error('Error marking items as read:', error);
    }
  };

  const loadCoachData = async (coachId: string) => {
    try {
      setLoadingEvents(true);

      // Load upcoming events
      const eventsRef = collection(db, 'coaches', coachId, 'events');
      const now = new Date();
      const eventsQuery = query(eventsRef, orderBy('date', 'asc'), limit(5));
      const eventsSnapshot = await getDocs(eventsQuery);

      const events: ScheduleEvent[] = [];
      eventsSnapshot.forEach((doc) => {
        const data = doc.data();
        const eventDate = data.date.toDate();

        // Only include future events or events from today
        if (eventDate >= new Date(now.getFullYear(), now.getMonth(), now.getDate())) {
          events.push({
            id: doc.id,
            type: data.type,
            title: data.title,
            date: eventDate,
            time: data.time,
            location: data.location,
            opponent: data.opponent,
          });
        }
      });
      setUpcomingEvents(events);

      // Load recent messages
      const messagesRef = collection(db, 'coaches', coachId, 'messages');
      const messagesQuery = query(messagesRef, orderBy('sentAt', 'desc'), limit(3));
      const messagesSnapshot = await getDocs(messagesQuery);

      const messages: CoachMessage[] = [];
      messagesSnapshot.forEach((doc) => {
        const data = doc.data();
        messages.push({
          id: doc.id,
          title: data.title,
          content: data.content,
          sentAt: data.sentAt.toDate(),
        });
      });
      setRecentMessages(messages);

      // Load challenges
      const challengesRef = collection(db, 'coaches', coachId, 'challenges');
      const challengesQuery = query(challengesRef, where('active', '==', true), limit(1));
      const challengesSnapshot = await getDocs(challengesQuery);

      if (!challengesSnapshot.empty) {
        const challengeDoc = challengesSnapshot.docs[0];
        const data = challengeDoc.data();
        setActiveChallenge({
          id: challengeDoc.id,
          title: data.title,
          description: data.description,
          goalType: data.goalType,
          goalCount: data.goalCount,
          xpReward: data.xpReward,
          endDate: data.endDate.toDate(),
          completedBy: data.completedBy || [],
          winnerLimit: data.winnerLimit,
        });
      }

      // Load player's progress this week
      const user = auth.currentUser;
      if (user) {
        const userDoc = await getDoc(doc(db, 'users', user.uid));
        if (userDoc.exists()) {
          const userData = userDoc.data();
          setPlayerProgress({
            workouts: userData.workoutsThisWeek || 0,
            xp: userData.xpThisWeek || 0,
          });
        }
      }
    } catch (error) {
      console.error('Error loading coach data:', error);
    } finally {
      setLoadingEvents(false);
    }
  };

  const onRefresh = () => {
    setRefreshing(true);
    loadTeamData();
  };

  const handleJoinTeam = async () => {
    if (!teamCode.trim()) {
      Alert.alert(t('common.error'), t('team.enterTeamCode'));
      return;
    }

    setJoiningTeam(true);
    try {
      const user = auth.currentUser;
      if (!user) return;

      // Look up the invite code
      const codeDoc = await getDoc(doc(db, 'inviteCodes', teamCode.toUpperCase()));

      if (!codeDoc.exists()) {
        Alert.alert(t('common.error'), t('team.invalidCode'));
        setJoiningTeam(false);
        return;
      }

      const codeData = codeDoc.data();
      const coachId = codeData.coachId;

      // Get coach data
      const coachDoc = await getDoc(doc(db, 'users', coachId));
      if (!coachDoc.exists()) {
        Alert.alert(t('common.error'), t('team.coachNotFound'));
        setJoiningTeam(false);
        return;
      }

      const coachData = coachDoc.data();
      const teamId = coachData.teamId || coachId;

      console.log('🔍 Player joining team:');
      console.log('  Coach ID:', coachId);
      console.log('  Team ID:', teamId);
      console.log('  Player ID:', user.uid);

      // Update player's document
      await updateDoc(doc(db, 'users', user.uid), {
        role: 'player',
        teamId: teamId,
        coachId: coachId,
        updatedAt: new Date().toISOString(),
      });

      console.log('✅ Player successfully joined team');

      Alert.alert(
        t('common.success'),
        t('team.joinedTeam', { teamName: coachData.teamName || 'the team' })
      );

      // Reload team data
      loadTeamData();
      setTeamCode('');
    } catch (error) {
      console.error('Error joining team:', error);
      Alert.alert(t('common.error'), t('team.errorJoining'));
    } finally {
      setJoiningTeam(false);
    }
  };

  const handleLeaveTeam = () => {
    Alert.alert(
      t('team.leaveTeamTitle'),
      t('team.leaveTeamMessage'),
      [
        {
          text: t('common.cancel'),
          style: 'cancel',
        },
        {
          text: t('team.leaveTeam'),
          style: 'destructive',
          onPress: performLeaveTeam,
        },
      ]
    );
  };

  const performLeaveTeam = async () => {
    try {
      const user = auth.currentUser;
      if (!user) return;

      await updateDoc(doc(db, 'users', user.uid), {
        teamId: null,
        coachId: null,
        updatedAt: new Date().toISOString(),
      });

      Alert.alert(t('common.success'), t('team.leftTeam'));
      setHasTeam(false);
      setTeamData(null);
    } catch (error) {
      console.error('Error leaving team:', error);
      Alert.alert(t('common.error'), t('team.errorLeaving'));
    }
  };

  if (loading) {
    return (
      <View style={styles.container}>
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color="#8B5CF6" />
          <Text style={styles.loadingText}>{t('common.loading')}</Text>
        </View>
      </View>
    );
  }

  // No Team - Show Join Interface
  if (!hasTeam) {
    return (
      <View style={styles.container}>
        <View style={styles.header}>
          <Text style={styles.headerTitle}>{t('team.myTeam')}</Text>
        </View>

        <ScrollView
          style={styles.scrollView}
          contentContainerStyle={styles.noTeamContent}
          refreshControl={
            <RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor="#8B5CF6" />
          }
        >
          <View style={styles.noTeamCard}>
            <View style={styles.noTeamIcon}>
              <FontAwesome5 name="users" size={60} color="#8B5CF6" />
            </View>
            <Text style={styles.noTeamTitle}>{t('team.noTeamTitle')}</Text>
            <Text style={styles.noTeamMessage}>{t('team.noTeamMessage')}</Text>

            <View style={styles.joinForm}>
              <Text style={styles.joinLabel}>{t('team.enterCodeLabel')}</Text>
              <View style={styles.codeInputContainer}>
                <FontAwesome5 name="ticket-alt" size={20} color="#8B5CF6" style={styles.inputIcon} />
                <TextInput
                  style={styles.codeInput}
                  placeholder={t('team.codePlaceholder')}
                  value={teamCode}
                  onChangeText={(text) => setTeamCode(text.toUpperCase())}
                  autoCapitalize="characters"
                  maxLength={6}
                />
              </View>

              <TouchableOpacity
                style={[styles.joinButton, joiningTeam && styles.buttonDisabled]}
                onPress={handleJoinTeam}
                disabled={joiningTeam}
              >
                {joiningTeam ? (
                  <ActivityIndicator size="small" color="#FFFFFF" />
                ) : (
                  <>
                    <FontAwesome5 name="sign-in-alt" size={18} color="#FFFFFF" />
                    <Text style={styles.joinButtonText}>{t('team.joinTeamButton')}</Text>
                  </>
                )}
              </TouchableOpacity>
            </View>

            <View style={styles.infoBox}>
              <FontAwesome5 name="info-circle" size={16} color="#3B82F6" />
              <Text style={styles.infoText}>{t('team.joinInfo')}</Text>
            </View>

            <View style={styles.orDivider}>
              <View style={styles.dividerLine} />
              <Text style={styles.orText}>{t('common.or')}</Text>
              <View style={styles.dividerLine} />
            </View>

            <TouchableOpacity style={styles.soloButton}>
              <FontAwesome5 name="basketball-ball" size={18} color="#F97316" />
              <Text style={styles.soloButtonText}>{t('team.trainSolo')}</Text>
            </TouchableOpacity>
          </View>
        </ScrollView>
      </View>
    );
  }

  // Has Team - Show Team Details
  return (
    <View style={[styles.container, { backgroundColor: theme.background }]}>
      <View style={[styles.header, { backgroundColor: theme.headerBackground }]}>
        <View style={styles.teamInfo}>
          <Text style={[styles.teamName, { color: theme.headerText }]}>{teamData?.teamName}</Text>
          {teamData?.season && (
            <Text style={styles.teamSeason}>{t('team.season')} {teamData.season}</Text>
          )}
        </View>
      </View>

      <ScrollView
        style={styles.scrollView}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor="#8B5CF6" />
        }
      >
        <View style={styles.content}>
          {/* Coach Info Card */}
          <View style={styles.card}>
            <View style={styles.coachHeader}>
              <View style={styles.coachIconContainer}>
                <FontAwesome5 name="user-tie" size={32} color="#8B5CF6" />
              </View>
              <View style={styles.coachInfo}>
                <Text style={styles.coachLabel}>{t('team.coach')}</Text>
                <Text style={styles.coachNameText}>{teamData?.coachName}</Text>
              </View>
            </View>
            {teamData?.ageGroup && (
              <View style={styles.teamDetail}>
                <FontAwesome5 name="users" size={14} color="#6B7280" />
                <Text style={styles.teamDetailText}>{teamData.ageGroup}</Text>
              </View>
            )}
          </View>

          {/* Active Challenge */}
          {activeChallenge && (
            <View style={styles.challengeCard}>
              <View style={styles.challengeCardHeader}>
                <View style={styles.challengeIconContainer}>
                  <FontAwesome5 name="trophy" size={28} color="#F59E0B" />
                </View>
                <View style={styles.challengeBadge}>
                  <FontAwesome5 name="star" size={12} color="#FFFFFF" />
                  <Text style={styles.challengeBadgeText}>+{activeChallenge.xpReward} XP</Text>
                </View>
              </View>

              <Text style={styles.challengeCardTitle}>{activeChallenge.title}</Text>
              <Text style={styles.challengeCardDescription}>{activeChallenge.description}</Text>

              <View style={styles.challengeGoal}>
                <View style={styles.challengeGoalItem}>
                  <Text style={styles.challengeGoalLabel}>המטרה</Text>
                  <Text style={styles.challengeGoalValue}>
                    {activeChallenge.goalType === 'workouts' && `${activeChallenge.goalCount} אימונים`}
                    {activeChallenge.goalType === 'xp' && `${activeChallenge.goalCount} XP`}
                    {activeChallenge.goalType === 'coach_mission' && 'משימת מאמן'}
                  </Text>
                </View>
                {activeChallenge.goalType !== 'coach_mission' && (
                  <View style={styles.challengeGoalItem}>
                    <Text style={styles.challengeGoalLabel}>התקדמות שלך</Text>
                    <Text style={styles.challengeGoalValue}>
                      {activeChallenge.goalType === 'workouts' && `${playerProgress.workouts}/${activeChallenge.goalCount}`}
                      {activeChallenge.goalType === 'xp' && `${playerProgress.xp}/${activeChallenge.goalCount}`}
                    </Text>
                  </View>
                )}
              </View>

              {/* Winner Limit Warning */}
              {activeChallenge.winnerLimit && (
                <View style={styles.winnerLimitBanner}>
                  <FontAwesome5 name="medal" size={16} color="#F59E0B" />
                  <Text style={styles.winnerLimitText}>
                    {activeChallenge.completedBy.length >= activeChallenge.winnerLimit ? (
                      <Text style={{color: '#EF4444', fontWeight: 'bold'}}>
                        כל המקומות תפוסים! {activeChallenge.winnerLimit} שחקנים כבר השלימו
                      </Text>
                    ) : (
                      <>
                        <Text style={{fontWeight: 'bold'}}>{activeChallenge.winnerLimit - activeChallenge.completedBy.length}</Text>
                        {' '}מקומות נותרו מתוך {activeChallenge.winnerLimit}
                        {activeChallenge.winnerLimit === 1 ? ' - הראשון בלבד מקבל פרס!' : ''}
                      </>
                    )}
                  </Text>
                </View>
              )}

              {activeChallenge.goalType !== 'coach_mission' && (
                <View style={styles.challengeProgressSection}>
                  <View style={styles.challengeProgressBar}>
                    <View
                      style={[
                        styles.challengeProgressBarFill,
                        {
                          width: `${Math.min(
                            100,
                            ((activeChallenge.goalType === 'workouts' ? playerProgress.workouts : playerProgress.xp) /
                              activeChallenge.goalCount) *
                              100
                          )}%`,
                        },
                      ]}
                    />
                  </View>
                </View>
              )}

              <Text style={styles.challengeDeadline}>
                עד {activeChallenge.endDate.toLocaleDateString('he-IL', { weekday: 'long', day: 'numeric', month: 'short' })}
              </Text>

              {/* Completed badge */}
              {activeChallenge.completedBy.includes(auth.currentUser?.uid || '') && (
                <View style={styles.completedBadge}>
                  <FontAwesome5 name="check-circle" size={20} color="#10B981" />
                  <Text style={styles.completedBadgeText}>השלמת את האתגר!</Text>
                </View>
              )}
            </View>
          )}

          {/* Recent Messages */}
          <View style={styles.card}>
            <View style={styles.sectionHeader}>
              <FontAwesome5 name="bullhorn" size={20} color="#8B5CF6" />
              <Text style={styles.sectionTitle}>{t('team.coachMessage')}</Text>
            </View>

            {loadingEvents ? (
              <ActivityIndicator size="small" color="#8B5CF6" style={{ marginTop: 12 }} />
            ) : recentMessages.length > 0 ? (
              <View style={styles.messagesList}>
                {recentMessages.map((message) => (
                  <View key={message.id} style={styles.messageItem}>
                    <View style={styles.messageHeader}>
                      <Text style={styles.messageTitle} numberOfLines={1}>
                        {message.title}
                      </Text>
                      <Text style={styles.messageTime}>
                        {message.sentAt.toLocaleDateString('he-IL', {
                          day: 'numeric',
                          month: 'short',
                        })}
                      </Text>
                    </View>
                    <Text style={styles.messageContent} numberOfLines={2}>
                      {message.content}
                    </Text>
                  </View>
                ))}
              </View>
            ) : (
              <Text style={styles.emptyText}>אין הודעות חדשות</Text>
            )}
          </View>

          {/* Upcoming Events */}
          <View style={styles.card}>
            <View style={styles.sectionHeader}>
              <FontAwesome5 name="calendar" size={20} color="#8B5CF6" />
              <Text style={styles.sectionTitle}>{t('team.upcomingGames')}</Text>
            </View>

            {loadingEvents ? (
              <ActivityIndicator size="small" color="#8B5CF6" style={{ marginTop: 12 }} />
            ) : upcomingEvents.length > 0 ? (
              <View style={styles.eventsList}>
                {upcomingEvents.map((event) => (
                  <View key={event.id} style={styles.eventItem}>
                    <View
                      style={[
                        styles.eventIcon,
                        { backgroundColor: event.type === 'practice' ? '#FFF7ED' : '#DCFCE7' },
                      ]}
                    >
                      <FontAwesome5
                        name={event.type === 'practice' ? 'basketball-ball' : 'trophy'}
                        size={16}
                        color={event.type === 'practice' ? '#F97316' : '#10B981'}
                      />
                    </View>

                    <View style={styles.eventDetails}>
                      <Text style={styles.eventTitle} numberOfLines={1}>
                        {event.title}
                      </Text>
                      <View style={styles.eventMeta}>
                        <View style={styles.eventMetaItem}>
                          <FontAwesome5 name="calendar" size={10} color="#6B7280" />
                          <Text style={styles.eventMetaText}>
                            {event.date.toLocaleDateString('he-IL', {
                              weekday: 'short',
                              day: 'numeric',
                              month: 'short',
                            })}
                          </Text>
                        </View>
                        <View style={styles.eventMetaItem}>
                          <FontAwesome5 name="clock" size={10} color="#6B7280" />
                          <Text style={styles.eventMetaText}>{event.time}</Text>
                        </View>
                        <View style={styles.eventMetaItem}>
                          <FontAwesome5 name="map-marker-alt" size={10} color="#6B7280" />
                          <Text style={styles.eventMetaText} numberOfLines={1}>
                            {event.location}
                          </Text>
                        </View>
                      </View>
                    </View>

                    <View
                      style={[
                        styles.eventTypeBadge,
                        { backgroundColor: event.type === 'practice' ? '#F97316' : '#10B981' },
                      ]}
                    >
                      <Text style={styles.eventTypeBadgeText}>
                        {event.type === 'practice' ? 'אימון' : 'משחק'}
                      </Text>
                    </View>
                  </View>
                ))}
              </View>
            ) : (
              <Text style={styles.emptyText}>אין אירועים קרובים</Text>
            )}
          </View>

          {/* Leaderboard Coming Soon */}
          <View style={styles.comingSoonCard}>
            <FontAwesome5 name="trophy" size={24} color="#9CA3AF" />
            <Text style={styles.comingSoonTitle}>{t('team.leaderboardComingSoon')}</Text>
            <Text style={styles.comingSoonText}>{t('team.leaderboardComingSoonDesc')}</Text>
          </View>

          {/* Leave Team Button */}
          <TouchableOpacity style={styles.leaveTeamButton} onPress={handleLeaveTeam}>
            <FontAwesome5 name="sign-out-alt" size={16} color="#EF4444" />
            <Text style={styles.leaveTeamText}>{t('team.leaveTeam')}</Text>
          </TouchableOpacity>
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
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    gap: 16,
  },
  loadingText: {
    fontSize: 16,
    color: '#6B7280',
  },
  header: {
    backgroundColor: '#8B5CF6',
    paddingTop: 50,
    paddingBottom: 20,
    paddingHorizontal: 16,
  },
  headerTitle: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#FFFFFF',
  },
  teamInfo: {
    flex: 1,
  },
  teamName: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#FFFFFF',
    marginBottom: 4,
  },
  teamSeason: {
    fontSize: 14,
    color: 'rgba(255, 255, 255, 0.8)',
  },
  scrollView: {
    flex: 1,
  },
  noTeamContent: {
    padding: 20,
    paddingTop: 40,
  },
  noTeamCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 20,
    padding: 32,
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 5,
  },
  noTeamIcon: {
    width: 120,
    height: 120,
    borderRadius: 60,
    backgroundColor: '#F3F4F6',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 24,
  },
  noTeamTitle: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#1F2937',
    marginBottom: 12,
    textAlign: 'center',
  },
  noTeamMessage: {
    fontSize: 16,
    color: '#6B7280',
    textAlign: 'center',
    lineHeight: 24,
    marginBottom: 32,
  },
  joinForm: {
    width: '100%',
    marginBottom: 24,
  },
  joinLabel: {
    fontSize: 16,
    fontWeight: '600',
    color: '#1F2937',
    marginBottom: 12,
  },
  codeInputContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#F9FAFB',
    borderRadius: 12,
    borderWidth: 2,
    borderColor: '#8B5CF6',
    paddingHorizontal: 16,
    marginBottom: 16,
  },
  inputIcon: {
    marginRight: 12,
  },
  codeInput: {
    flex: 1,
    paddingVertical: 16,
    fontSize: 18,
    fontWeight: 'bold',
    color: '#1F2937',
    letterSpacing: 2,
  },
  joinButton: {
    flexDirection: 'row',
    backgroundColor: '#8B5CF6',
    paddingVertical: 16,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 10,
  },
  joinButtonText: {
    color: '#FFFFFF',
    fontSize: 18,
    fontWeight: 'bold',
  },
  buttonDisabled: {
    opacity: 0.6,
  },
  infoBox: {
    flexDirection: 'row',
    backgroundColor: '#EFF6FF',
    borderRadius: 12,
    padding: 16,
    gap: 12,
    borderWidth: 1,
    borderColor: '#BFDBFE',
    width: '100%',
    marginBottom: 24,
  },
  infoText: {
    flex: 1,
    fontSize: 14,
    color: '#1E40AF',
    lineHeight: 20,
  },
  orDivider: {
    flexDirection: 'row',
    alignItems: 'center',
    width: '100%',
    marginBottom: 24,
  },
  dividerLine: {
    flex: 1,
    height: 1,
    backgroundColor: '#E5E7EB',
  },
  orText: {
    fontSize: 14,
    color: '#9CA3AF',
    marginHorizontal: 16,
    fontWeight: '600',
  },
  soloButton: {
    flexDirection: 'row',
    backgroundColor: '#FFFFFF',
    paddingVertical: 14,
    paddingHorizontal: 24,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 10,
    borderWidth: 2,
    borderColor: '#F97316',
  },
  soloButtonText: {
    color: '#F97316',
    fontSize: 16,
    fontWeight: '600',
  },
  content: {
    padding: 16,
    paddingBottom: 40,
  },
  card: {
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    padding: 20,
    marginBottom: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  coachHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 16,
    marginBottom: 12,
  },
  coachIconContainer: {
    width: 64,
    height: 64,
    borderRadius: 32,
    backgroundColor: '#F3F4F6',
    justifyContent: 'center',
    alignItems: 'center',
  },
  coachInfo: {
    flex: 1,
  },
  coachLabel: {
    fontSize: 14,
    color: '#6B7280',
    marginBottom: 4,
  },
  coachNameText: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#1F2937',
  },
  teamDetail: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    paddingTop: 12,
    borderTopWidth: 1,
    borderTopColor: '#E5E7EB',
  },
  teamDetailText: {
    fontSize: 14,
    color: '#6B7280',
    fontWeight: '600',
  },
  comingSoonCard: {
    backgroundColor: '#F9FAFB',
    borderRadius: 16,
    padding: 24,
    marginBottom: 16,
    alignItems: 'center',
    borderWidth: 2,
    borderColor: '#E5E7EB',
    borderStyle: 'dashed',
  },
  comingSoonTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#6B7280',
    marginTop: 12,
    marginBottom: 8,
  },
  comingSoonText: {
    fontSize: 14,
    color: '#9CA3AF',
    textAlign: 'center',
    lineHeight: 20,
  },
  leaveTeamButton: {
    flexDirection: 'row',
    backgroundColor: '#FEF2F2',
    paddingVertical: 14,
    paddingHorizontal: 20,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 10,
    borderWidth: 1,
    borderColor: '#FCA5A5',
    marginTop: 8,
  },
  leaveTeamText: {
    color: '#EF4444',
    fontSize: 16,
    fontWeight: '600',
  },
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    marginBottom: 16,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#1F2937',
  },
  messagesList: {
    gap: 12,
  },
  messageItem: {
    backgroundColor: '#F9FAFB',
    padding: 14,
    borderRadius: 12,
    borderLeftWidth: 3,
    borderLeftColor: '#8B5CF6',
  },
  messageHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 6,
  },
  messageTitle: {
    fontSize: 15,
    fontWeight: 'bold',
    color: '#1F2937',
    flex: 1,
  },
  messageTime: {
    fontSize: 11,
    color: '#6B7280',
    marginLeft: 8,
  },
  messageContent: {
    fontSize: 14,
    color: '#4B5563',
    lineHeight: 20,
  },
  eventsList: {
    gap: 12,
  },
  eventItem: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#F9FAFB',
    padding: 12,
    borderRadius: 12,
    gap: 12,
  },
  eventIcon: {
    width: 36,
    height: 36,
    borderRadius: 18,
    justifyContent: 'center',
    alignItems: 'center',
  },
  eventDetails: {
    flex: 1,
  },
  eventTitle: {
    fontSize: 15,
    fontWeight: 'bold',
    color: '#1F2937',
    marginBottom: 6,
  },
  eventMeta: {
    flexDirection: 'row',
    gap: 10,
    flexWrap: 'wrap',
  },
  eventMetaItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  eventMetaText: {
    fontSize: 11,
    color: '#6B7280',
  },
  eventTypeBadge: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 8,
  },
  eventTypeBadgeText: {
    fontSize: 11,
    fontWeight: '600',
    color: '#FFFFFF',
  },
  emptyText: {
    fontSize: 14,
    color: '#9CA3AF',
    textAlign: 'center',
    marginTop: 8,
    fontStyle: 'italic',
  },
  challengeCard: {
    backgroundColor: '#FEF3C7',
    borderRadius: 16,
    padding: 20,
    marginHorizontal: 16,
    marginBottom: 16,
    borderWidth: 2,
    borderColor: '#F59E0B',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.15,
    shadowRadius: 8,
    elevation: 5,
  },
  challengeCardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
  },
  challengeIconContainer: {
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: '#FFFFFF',
    justifyContent: 'center',
    alignItems: 'center',
  },
  challengeBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#F59E0B',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 20,
    gap: 6,
  },
  challengeBadgeText: {
    fontSize: 14,
    fontWeight: 'bold',
    color: '#FFFFFF',
  },
  challengeCardTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#1F2937',
    marginBottom: 8,
  },
  challengeCardDescription: {
    fontSize: 15,
    color: '#6B7280',
    lineHeight: 22,
    marginBottom: 16,
  },
  challengeGoal: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    marginBottom: 16,
    paddingVertical: 12,
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
  },
  challengeGoalItem: {
    alignItems: 'center',
  },
  challengeGoalLabel: {
    fontSize: 12,
    color: '#6B7280',
    marginBottom: 4,
    fontWeight: '500',
  },
  challengeGoalValue: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#1F2937',
  },
  challengeProgressSection: {
    marginBottom: 12,
  },
  challengeProgressBar: {
    height: 12,
    backgroundColor: '#FFFFFF',
    borderRadius: 6,
    overflow: 'hidden',
    marginBottom: 8,
  },
  challengeProgressBarFill: {
    height: '100%',
    backgroundColor: '#10B981',
    borderRadius: 6,
  },
  challengeDeadline: {
    fontSize: 13,
    color: '#6B7280',
    textAlign: 'center',
    fontWeight: '500',
  },
  completedBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#DCFCE7',
    paddingVertical: 10,
    paddingHorizontal: 16,
    borderRadius: 10,
    gap: 8,
    marginTop: 12,
  },
  completedBadgeText: {
    fontSize: 15,
    fontWeight: 'bold',
    color: '#10B981',
  },
  winnerLimitBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FEF3C7',
    paddingVertical: 10,
    paddingHorizontal: 14,
    borderRadius: 10,
    gap: 10,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: '#F59E0B',
  },
  winnerLimitText: {
    flex: 1,
    fontSize: 14,
    color: '#92400E',
    lineHeight: 20,
  },
});
