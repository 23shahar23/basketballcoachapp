import { useLocalSearchParams, useRouter } from 'expo-router';
import { deleteDoc, doc, getDoc, updateDoc } from 'firebase/firestore';
import { useEffect, useState } from 'react';
import { Alert, ActivityIndicator, KeyboardAvoidingView, Platform, ScrollView, StyleSheet, Text, TextInput, TouchableOpacity, View } from 'react-native';
import { FontAwesome5, Ionicons } from '@expo/vector-icons';
import { auth, db } from '../config/firebase';
import { useTheme } from '../contexts/ThemeContext';

export default function GameDetailsScreen() {
  const router = useRouter();
  const { theme } = useTheme();
  const { id } = useLocalSearchParams();
  const user = auth.currentUser;

  const [editing, setEditing] = useState(false);
  const [loading, setLoading] = useState(true);

  // פרטי המשחק
  const [title, setTitle] = useState('');
  const [date, setDate] = useState('');
  const [time, setTime] = useState('');
  const [myScore, setMyScore] = useState('');
  const [opponentScore, setOpponentScore] = useState('');

  // סטטיסטיקות
  const [points, setPoints] = useState('');
  const [fgMade, setFgMade] = useState('');
  const [fgAttempted, setFgAttempted] = useState('');
  const [threeMade, setThreeMade] = useState('');
  const [threeAttempted, setThreeAttempted] = useState('');
  const [ftMade, setFtMade] = useState('');
  const [ftAttempted, setFtAttempted] = useState('');
  const [reboundsTotal, setReboundsTotal] = useState('');
  const [reboundsOffensive, setReboundsOffensive] = useState('');
  const [reboundsDefensive, setReboundsDefensive] = useState('');
  const [assists, setAssists] = useState('');
  const [steals, setSteals] = useState('');
  const [blocks, setBlocks] = useState('');
  const [turnovers, setTurnovers] = useState('');
  const [minutes, setMinutes] = useState('');
  const [notes, setNotes] = useState('');

  useEffect(() => {
    loadGame();
  }, []);

  const loadGame = async () => {
    if (!user || !id) return;

    try {
      const gameRef = doc(db, 'users', user.uid, 'games', id as string);
      const gameSnap = await getDoc(gameRef);

      if (gameSnap.exists()) {
        const data = gameSnap.data();
        setTitle(data.title || '');
        setDate(data.date || '');
        setTime(data.time || '');
        setMyScore(data.myScore?.toString() || '');
        setOpponentScore(data.opponentScore?.toString() || '');
        setPoints(data.points?.toString() || '');
        setFgMade(data.fieldGoalsMade?.toString() || '');
        setFgAttempted(data.fieldGoalsAttempted?.toString() || '');
        setThreeMade(data.threePointersMade?.toString() || '');
        setThreeAttempted(data.threePointersAttempted?.toString() || '');
        setFtMade(data.freeThrowsMade?.toString() || '');
        setFtAttempted(data.freeThrowsAttempted?.toString() || '');
        setReboundsTotal(data.reboundsTotal?.toString() || '');
        setReboundsOffensive(data.reboundsOffensive?.toString() || '');
        setReboundsDefensive(data.reboundsDefensive?.toString() || '');
        setAssists(data.assists?.toString() || '');
        setSteals(data.steals?.toString() || '');
        setBlocks(data.blocks?.toString() || '');
        setTurnovers(data.turnovers?.toString() || '');
        setMinutes(data.minutesPlayed?.toString() || '');
        setNotes(data.notes || '');
      }
    } catch (error) {
      console.error('Error loading game:', error);
      Alert.alert('שגיאה', 'לא ניתן לטעון את המשחק');
    } finally {
      setLoading(false);
    }
  };

  const handleSave = async () => {
    if (!user || !id) return;

    setLoading(true);

    try {
      const gameRef = doc(db, 'users', user.uid, 'games', id as string);
      await updateDoc(gameRef, {
        title: title.trim(),
        date,
        time,
        myScore: Number(myScore) || 0,
        opponentScore: Number(opponentScore) || 0,
        points: Number(points) || 0,
        fieldGoalsMade: Number(fgMade) || 0,
        fieldGoalsAttempted: Number(fgAttempted) || 0,
        threePointersMade: Number(threeMade) || 0,
        threePointersAttempted: Number(threeAttempted) || 0,
        freeThrowsMade: Number(ftMade) || 0,
        freeThrowsAttempted: Number(ftAttempted) || 0,
        reboundsTotal: Number(reboundsTotal) || 0,
        reboundsOffensive: Number(reboundsOffensive) || 0,
        reboundsDefensive: Number(reboundsDefensive) || 0,
        assists: Number(assists) || 0,
        steals: Number(steals) || 0,
        blocks: Number(blocks) || 0,
        turnovers: Number(turnovers) || 0,
        minutesPlayed: Number(minutes) || 0,
        notes: notes.trim(),
        updatedAt: new Date().toISOString(),
      });

      Alert.alert('הצלחה! 🎉', 'המשחק עודכן בהצלחה');
      setEditing(false);
    } catch (error) {
      console.error('Error updating game:', error);
      Alert.alert('שגיאה', 'אירעה שגיאה בעדכון המשחק');
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = () => {
    Alert.alert(
      'מחיקת משחק',
      'האם אתה בטוח שברצונך למחוק את המשחק?',
      [
        { text: 'ביטול', style: 'cancel' },
        {
          text: 'מחק',
          style: 'destructive',
          onPress: async () => {
            if (!user || !id) return;
            try {
              const gameRef = doc(db, 'users', user.uid, 'games', id as string);
              await deleteDoc(gameRef);
              Alert.alert('נמחק', 'המשחק נמחק בהצלחה');
              router.replace('/GamesScreen');
            } catch (error) {
              console.error('Error deleting game:', error);
              Alert.alert('שגיאה', 'לא ניתן למחוק את המשחק');
            }
          },
        },
      ]
    );
  };

  const calculatePercentage = (made: string, attempted: string) => {
    const m = Number(made);
    const a = Number(attempted);
    if (a === 0) return '0';
    return Math.round((m / a) * 100).toString();
  };

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('he-IL', { day: '2-digit', month: '2-digit', year: 'numeric' });
  };

  const won = Number(myScore) > Number(opponentScore);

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
        <Text style={[styles.headerTitle, { color: theme.headerText }]}>פרטי המשחק</Text>
        <View style={styles.headerSpacer} />
      </View>

      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        style={styles.content}
      >
        <ScrollView
          style={styles.scrollView}
          contentContainerStyle={styles.scrollContent}
          keyboardShouldPersistTaps="handled"
        >

          <View style={styles.formCard}>
            {/* כותרת ותוצאה */}
            <View style={styles.summarySection}>
              {editing ? (
                <TextInput
                  style={styles.titleInput}
                  value={title}
                  onChangeText={setTitle}
                />
              ) : (
                <Text style={styles.gameTitle}>{title}</Text>
              )}

              <View style={[styles.resultBadge, won ? styles.winBadge : styles.lossBadge]}>
                <Text style={[styles.resultText, won ? styles.winText : styles.lossText]}>
                  {won ? 'ניצחון' : 'הפסד'}
                </Text>
              </View>

              {editing ? (
                <View style={styles.row}>
                  <View style={styles.halfInput}>
                    <Text style={styles.label}>תאריך</Text>
                    <TextInput
                      style={styles.input}
                      value={date}
                      onChangeText={setDate}
                    />
                  </View>
                  <View style={styles.halfInput}>
                    <Text style={styles.label}>שעה</Text>
                    <TextInput
                      style={styles.input}
                      value={time}
                      onChangeText={setTime}
                    />
                  </View>
                </View>
              ) : (
                <View style={styles.dateTimeRow}>
                  <View style={styles.dateItem}>
                    <FontAwesome5 name="calendar" size={12} color="#6B7280" />
                    <Text style={styles.dateText}>{formatDate(date)}</Text>
                  </View>
                  <View style={styles.dateItem}>
                    <FontAwesome5 name="clock" size={12} color="#6B7280" />
                    <Text style={styles.timeText}>{time}</Text>
                  </View>
                </View>
              )}

              {/* Score */}
              <View style={styles.scoreSection}>
                {editing ? (
                  <View style={styles.row}>
                    <View style={styles.halfInput}>
                      <TextInput
                        style={styles.scoreInput}
                        value={myScore}
                        onChangeText={setMyScore}
                        keyboardType="number-pad"
                      />
                      <Text style={styles.scoreLabel}>אנחנו</Text>
                    </View>
                    <Text style={styles.scoreDivider}>-</Text>
                    <View style={styles.halfInput}>
                      <TextInput
                        style={styles.scoreInput}
                        value={opponentScore}
                        onChangeText={setOpponentScore}
                        keyboardType="number-pad"
                      />
                      <Text style={styles.scoreLabel}>יריב</Text>
                    </View>
                  </View>
                ) : (
                  <View style={styles.scoreDisplay}>
                    <View style={styles.scoreBox}>
                      <Text style={[styles.scoreValue, won && styles.winScore]}>{myScore}</Text>
                      <Text style={styles.scoreLabel}>אנחנו</Text>
                    </View>
                    <Text style={styles.scoreDivider}>-</Text>
                    <View style={styles.scoreBox}>
                      <Text style={[styles.scoreValue, !won && styles.lossScore]}>{opponentScore}</Text>
                      <Text style={styles.scoreLabel}>יריב</Text>
                    </View>
                  </View>
                )}
              </View>
            </View>

            {/* Stats */}
            <View style={styles.statsSection}>
              <View style={styles.sectionTitleRow}>
                <FontAwesome5 name="chart-bar" size={18} color={theme.primary} />
                <Text style={styles.sectionTitle}>הסטטיסטיקה שלי</Text>
              </View>

              {editing ? (
                <>
                  <Text style={styles.label}>נקודות</Text>
                  <TextInput
                    style={styles.input}
                    value={points}
                    onChangeText={setPoints}
                    keyboardType="number-pad"
                  />

                  <Text style={styles.label}>זריקות שדה</Text>
                  <View style={styles.row}>
                    <View style={styles.halfInput}>
                      <TextInput
                        style={styles.input}
                        placeholder="הצלחות"
                        value={fgMade}
                        onChangeText={setFgMade}
                        keyboardType="number-pad"
                      />
                    </View>
                    <View style={styles.halfInput}>
                      <TextInput
                        style={styles.input}
                        placeholder="ניסיונות"
                        value={fgAttempted}
                        onChangeText={setFgAttempted}
                        keyboardType="number-pad"
                      />
                    </View>
                  </View>

                  <Text style={styles.label}>זריקות תלת</Text>
                  <View style={styles.row}>
                    <View style={styles.halfInput}>
                      <TextInput
                        style={styles.input}
                        placeholder="הצלחות"
                        value={threeMade}
                        onChangeText={setThreeMade}
                        keyboardType="number-pad"
                      />
                    </View>
                    <View style={styles.halfInput}>
                      <TextInput
                        style={styles.input}
                        placeholder="ניסיונות"
                        value={threeAttempted}
                        onChangeText={setThreeAttempted}
                        keyboardType="number-pad"
                      />
                    </View>
                  </View>

                  <Text style={styles.label}>זריקות חופשיות</Text>
                  <View style={styles.row}>
                    <View style={styles.halfInput}>
                      <TextInput
                        style={styles.input}
                        placeholder="הצלחות"
                        value={ftMade}
                        onChangeText={setFtMade}
                        keyboardType="number-pad"
                      />
                    </View>
                    <View style={styles.halfInput}>
                      <TextInput
                        style={styles.input}
                        placeholder="ניסיונות"
                        value={ftAttempted}
                        onChangeText={setFtAttempted}
                        keyboardType="number-pad"
                      />
                    </View>
                  </View>

                  <Text style={styles.label}>ריבאונדים</Text>
                  <TextInput
                    style={styles.input}
                    placeholder="סה״כ"
                    value={reboundsTotal}
                    onChangeText={setReboundsTotal}
                    keyboardType="number-pad"
                  />
                  <View style={styles.row}>
                    <View style={styles.halfInput}>
                      <TextInput
                        style={styles.input}
                        placeholder="התקפיים"
                        value={reboundsOffensive}
                        onChangeText={setReboundsOffensive}
                        keyboardType="number-pad"
                      />
                    </View>
                    <View style={styles.halfInput}>
                      <TextInput
                        style={styles.input}
                        placeholder="הגנתיים"
                        value={reboundsDefensive}
                        onChangeText={setReboundsDefensive}
                        keyboardType="number-pad"
                      />
                    </View>
                  </View>

                  <View style={styles.row}>
                    <View style={styles.halfInput}>
                      <Text style={styles.label}>אסיסטים</Text>
                      <TextInput style={styles.input} value={assists} onChangeText={setAssists} keyboardType="number-pad" />
                    </View>
                    <View style={styles.halfInput}>
                      <Text style={styles.label}>חטיפות</Text>
                      <TextInput style={styles.input} value={steals} onChangeText={setSteals} keyboardType="number-pad" />
                    </View>
                  </View>

                  <View style={styles.row}>
                    <View style={styles.halfInput}>
                      <Text style={styles.label}>בלוקים</Text>
                      <TextInput style={styles.input} value={blocks} onChangeText={setBlocks} keyboardType="number-pad" />
                    </View>
                    <View style={styles.halfInput}>
                      <Text style={styles.label}>אובדנים</Text>
                      <TextInput style={styles.input} value={turnovers} onChangeText={setTurnovers} keyboardType="number-pad" />
                    </View>
                  </View>

                  <Text style={styles.label}>דקות משחק</Text>
                  <TextInput style={styles.input} value={minutes} onChangeText={setMinutes} keyboardType="number-pad" />

                  <Text style={styles.label}>הערות</Text>
                  <TextInput
                    style={[styles.input, styles.notesInput]}
                    value={notes}
                    onChangeText={setNotes}
                    multiline
                    numberOfLines={4}
                  />
                </>
              ) : (
                <>
                  <View style={styles.statRow}>
                    <Text style={styles.statLabel}>נקודות:</Text>
                    <Text style={styles.statValue}>{points}</Text>
                  </View>

                  <View style={styles.statRow}>
                    <Text style={styles.statLabel}>זריקות שדה:</Text>
                    <Text style={styles.statValue}>
                      {fgMade}/{fgAttempted} ({calculatePercentage(fgMade, fgAttempted)}%)
                    </Text>
                  </View>

                  <View style={styles.statRow}>
                    <Text style={styles.statLabel}>זריקות תלת:</Text>
                    <Text style={styles.statValue}>
                      {threeMade}/{threeAttempted} ({calculatePercentage(threeMade, threeAttempted)}%)
                    </Text>
                  </View>

                  <View style={styles.statRow}>
                    <Text style={styles.statLabel}>זריקות חופשיות:</Text>
                    <Text style={styles.statValue}>
                      {ftMade}/{ftAttempted} ({calculatePercentage(ftMade, ftAttempted)}%)
                    </Text>
                  </View>

                  <View style={styles.statRow}>
                    <Text style={styles.statLabel}>ריבאונדים:</Text>
                    <Text style={styles.statValue}>
                      {reboundsTotal} (התקפיים: {reboundsOffensive || 0}, הגנתיים: {reboundsDefensive || 0})
                    </Text>
                  </View>

                  <View style={styles.statRow}>
                    <Text style={styles.statLabel}>אסיסטים:</Text>
                    <Text style={styles.statValue}>{assists}</Text>
                  </View>

                  <View style={styles.statRow}>
                    <Text style={styles.statLabel}>חטיפות:</Text>
                    <Text style={styles.statValue}>{steals}</Text>
                  </View>

                  <View style={styles.statRow}>
                    <Text style={styles.statLabel}>בלוקים:</Text>
                    <Text style={styles.statValue}>{blocks}</Text>
                  </View>

                  <View style={styles.statRow}>
                    <Text style={styles.statLabel}>אובדנים:</Text>
                    <Text style={styles.statValue}>{turnovers}</Text>
                  </View>

                  <View style={styles.statRow}>
                    <Text style={styles.statLabel}>דקות משחק:</Text>
                    <Text style={styles.statValue}>{minutes}</Text>
                  </View>

                  {notes && (
                    <View style={styles.notesSection}>
                      <Text style={styles.notesLabel}>הערות:</Text>
                      <Text style={styles.notesText}>{notes}</Text>
                    </View>
                  )}
                </>
              )}
            </View>

            {/* Buttons */}
            {editing ? (
              <>
                <TouchableOpacity
                  style={[styles.saveButton, loading && styles.saveButtonDisabled]}
                  onPress={handleSave}
                  disabled={loading}
                >
                  <FontAwesome5 name="save" size={16} color={theme.headerText} />
                  <Text style={styles.saveButtonText}>{loading ? 'שומר...' : 'שמור שינויים'}</Text>
                </TouchableOpacity>

                <TouchableOpacity style={styles.cancelButton} onPress={() => setEditing(false)}>
                  <Text style={styles.cancelButtonText}>ביטול</Text>
                </TouchableOpacity>
              </>
            ) : (
              <>
                <TouchableOpacity style={styles.editButton} onPress={() => setEditing(true)}>
                  <FontAwesome5 name="edit" size={16} color={theme.headerText} />
                  <Text style={styles.editButtonText}>ערוך משחק</Text>
                </TouchableOpacity>

                <TouchableOpacity style={styles.deleteButton} onPress={handleDelete}>
                  <FontAwesome5 name="trash" size={16} color={theme.headerText} />
                  <Text style={styles.deleteButtonText}>מחק משחק</Text>
                </TouchableOpacity>
              </>
            )}
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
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
  content: {
    flex: 1,
  },
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    padding: 16,
    paddingBottom: 40,
  },
  formCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    padding: 20,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  summarySection: {
    marginBottom: 20,
    paddingBottom: 20,
    borderBottomWidth: 1,
    borderBottomColor: '#E5E7EB',
  },
  gameTitle: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#1F2937',
    textAlign: 'center',
    marginBottom: 10,
  },
  titleInput: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#1F2937',
    textAlign: 'center',
    backgroundColor: '#F3F4F6',
    padding: 10,
    borderRadius: 10,
    marginBottom: 10,
    borderWidth: 1,
    borderColor: '#E5E7EB',
  },
  resultBadge: {
    alignSelf: 'center',
    paddingHorizontal: 16,
    paddingVertical: 6,
    borderRadius: 12,
    marginBottom: 15,
  },
  winBadge: {
    backgroundColor: '#D1FAE5',
  },
  lossBadge: {
    backgroundColor: '#FEE2E2',
  },
  resultText: {
    fontSize: 14,
    fontWeight: '600',
    textAlign: 'center',
  },
  winText: {
    color: '#10B981',
  },
  lossText: {
    color: '#EF4444',
  },
  dateTimeRow: {
    flexDirection: 'row',
    gap: 16,
    marginBottom: 15,
    justifyContent: 'center',
  },
  dateItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  dateText: {
    fontSize: 13,
    color: '#6B7280',
  },
  timeText: {
    fontSize: 13,
    color: '#6B7280',
  },
  scoreSection: {
    backgroundColor: '#FFF7ED',
    borderRadius: 12,
    padding: 20,
  },
  scoreDisplay: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
  },
  scoreBox: {
    alignItems: 'center',
  },
  scoreValue: {
    fontSize: 40,
    fontWeight: 'bold',
    color: '#1F2937',
  },
  winScore: {
    color: '#10B981',
  },
  lossScore: {
    color: '#EF4444',
  },
  scoreLabel: {
    fontSize: 12,
    color: '#6B7280',
    marginTop: 4,
    textAlign: 'center',
    fontWeight: '600',
  },
  scoreDivider: {
    fontSize: 28,
    color: '#F97316',
    marginHorizontal: 20,
    fontWeight: 'bold',
  },
  scoreInput: {
    fontSize: 32,
    fontWeight: 'bold',
    textAlign: 'center',
    backgroundColor: '#F3F4F6',
    padding: 10,
    borderRadius: 10,
    marginBottom: 5,
    borderWidth: 1,
    borderColor: '#E5E7EB',
  },
  statsSection: {
    marginBottom: 20,
  },
  sectionTitleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginBottom: 15,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#1F2937',
  },
  statRow: {
    flexDirection: 'row-reverse',
    justifyContent: 'space-between',
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#E5E7EB',
  },
  statLabel: {
    fontSize: 14,
    color: '#6B7280',
    textAlign: 'right',
    fontWeight: '600',
  },
  statValue: {
    fontSize: 14,
    fontWeight: 'bold',
    color: '#F97316',
    textAlign: 'right',
  },
  notesSection: {
    marginTop: 15,
    padding: 15,
    backgroundColor: '#FFF7ED',
    borderRadius: 10,
  },
  notesLabel: {
    fontSize: 14,
    fontWeight: 'bold',
    color: '#1F2937',
    marginBottom: 8,
    textAlign: 'right',
  },
  notesText: {
    fontSize: 14,
    color: '#6B7280',
    lineHeight: 20,
    textAlign: 'right',
  },
  label: {
    fontSize: 14,
    fontWeight: '600',
    color: '#6B7280',
    marginBottom: 8,
    textAlign: 'right',
  },
  input: {
    backgroundColor: '#F3F4F6',
    padding: 12,
    borderRadius: 10,
    fontSize: 16,
    color: '#1F2937',
    marginBottom: 12,
    borderWidth: 1,
    borderColor: '#E5E7EB',
    textAlign: 'right',
  },
  notesInput: {
    height: 100,
    textAlignVertical: 'top',
    textAlign: 'right',
  },
  row: {
    flexDirection: 'row',
    gap: 10,
  },
  halfInput: {
    flex: 1,
  },
  editButton: {
    backgroundColor: '#F97316',
    padding: 14,
    borderRadius: 12,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 12,
    gap: 8,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  editButtonText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: 'bold',
  },
  saveButton: {
    backgroundColor: '#F97316',
    padding: 14,
    borderRadius: 12,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 12,
    gap: 8,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  saveButtonDisabled: {
    backgroundColor: '#9CA3AF',
  },
  saveButtonText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: 'bold',
  },
  cancelButton: {
    backgroundColor: '#6B7280',
    padding: 14,
    borderRadius: 12,
    alignItems: 'center',
    marginTop: 10,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  cancelButtonText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: 'bold',
  },
  deleteButton: {
    backgroundColor: '#EF4444',
    padding: 14,
    borderRadius: 12,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 10,
    gap: 8,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  deleteButtonText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: 'bold',
  },
});