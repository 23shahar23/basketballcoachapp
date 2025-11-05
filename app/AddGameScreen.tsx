import { useRouter } from 'expo-router';
import { addDoc, collection } from 'firebase/firestore';
import { useState } from 'react';
import { Alert, KeyboardAvoidingView, Platform, ScrollView, StyleSheet, Text, TextInput, TouchableOpacity, View } from 'react-native';
import { FontAwesome5, Ionicons } from '@expo/vector-icons';
import { auth, db } from '../config/firebase';
import { useTheme } from '../contexts/ThemeContext';

export default function AddGameScreen() {
  const router = useRouter();
  const { theme } = useTheme();
  const user = auth.currentUser;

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

  const [loading, setLoading] = useState(false);

  const validateInputs = () => {
    if (!title.trim()) {
      Alert.alert('שגיאה', 'נא להזין כותרת למשחק');
      return false;
    }
    if (!date.trim()) {
      Alert.alert('שגיאה', 'נא להזין תאריך');
      return false;
    }
    if (!time.trim()) {
      Alert.alert('שגיאה', 'נא להזין שעה');
      return false;
    }
    if (!myScore || !opponentScore) {
      Alert.alert('שגיאה', 'נא להזין תוצאת משחק');
      return false;
    }
    return true;
  };

  const handleSave = async () => {
    if (!validateInputs()) return;
    if (!user) return;

    setLoading(true);

    try {
      const gameData = {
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
        createdAt: new Date().toISOString(),
      };

      const gamesRef = collection(db, 'users', user.uid, 'games');
      await addDoc(gamesRef, gameData);

      Alert.alert('הצלחה! 🎉', 'המשחק נשמר בהצלחה');
      router.replace('/GamesScreen');
    } catch (error) {
      console.error('Error saving game:', error);
      Alert.alert('שגיאה', 'אירעה שגיאה בשמירת המשחק');
    } finally {
      setLoading(false);
    }
  };

  return (
    <View style={[styles.container, { backgroundColor: theme.background }]}>
      {/* Header */}
      <View style={[styles.header, { backgroundColor: theme.headerBackground }]}>
        <TouchableOpacity style={styles.backButton} onPress={() => router.back()}>
          <Ionicons name="arrow-back" size={24} color={theme.headerText} />
        </TouchableOpacity>
        <Text style={[styles.headerTitle, { color: theme.headerText }]}>הוסף משחק חדש</Text>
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
            {/* כותרת */}
            <View style={styles.section}>
              <View style={styles.sectionTitleRow}>
                <FontAwesome5 name="basketball-ball" size={18} color={theme.primary} />
                <Text style={styles.sectionTitle}>פרטי המשחק</Text>
              </View>
              
              <Text style={styles.label}>כותרת המשחק</Text>
              <TextInput
                style={styles.input}
                placeholder="לדוגמה: משחק נגד מכבי חיפה"
                placeholderTextColor="#9ca3af"
                value={title}
                onChangeText={setTitle}
              />

              <View style={styles.row}>
                <View style={styles.halfInput}>
                  <Text style={styles.label}>תאריך</Text>
                  <TextInput
                    style={styles.input}
                    placeholder="DD/MM/YYYY"
                    placeholderTextColor="#9ca3af"
                    value={date}
                    onChangeText={setDate}
                  />
                </View>
                <View style={styles.halfInput}>
                  <Text style={styles.label}>שעה</Text>
                  <TextInput
                    style={styles.input}
                    placeholder="HH:MM"
                    placeholderTextColor="#9ca3af"
                    value={time}
                    onChangeText={setTime}
                  />
                </View>
              </View>

              <Text style={styles.label}>תוצאת המשחק</Text>
              <View style={styles.row}>
                <View style={styles.halfInput}>
                  <TextInput
                    style={styles.input}
                    placeholder="ציון שלנו"
                    placeholderTextColor="#9ca3af"
                    value={myScore}
                    onChangeText={setMyScore}
                    keyboardType="number-pad"
                  />
                </View>
                <View style={styles.halfInput}>
                  <TextInput
                    style={styles.input}
                    placeholder="ציון יריב"
                    placeholderTextColor="#9ca3af"
                    value={opponentScore}
                    onChangeText={setOpponentScore}
                    keyboardType="number-pad"
                  />
                </View>
              </View>
            </View>

            {/* סטטיסטיקות */}
            <View style={styles.section}>
              <View style={styles.sectionTitleRow}>
                <FontAwesome5 name="chart-bar" size={18} color={theme.primary} />
                <Text style={styles.sectionTitle}>הסטטיסטיקה שלי</Text>
              </View>

              <Text style={styles.label}>נקודות אישיות</Text>
              <TextInput
                style={styles.input}
                placeholder="0"
                placeholderTextColor="#9ca3af"
                value={points}
                onChangeText={setPoints}
                keyboardType="number-pad"
              />

              <Text style={styles.label}>זריקות שדה (Field Goals)</Text>
              <View style={styles.row}>
                <View style={styles.halfInput}>
                  <TextInput
                    style={styles.input}
                    placeholder="הצלחות"
                    placeholderTextColor="#9ca3af"
                    value={fgMade}
                    onChangeText={setFgMade}
                    keyboardType="number-pad"
                  />
                </View>
                <View style={styles.halfInput}>
                  <TextInput
                    style={styles.input}
                    placeholder="ניסיונות"
                    placeholderTextColor="#9ca3af"
                    value={fgAttempted}
                    onChangeText={setFgAttempted}
                    keyboardType="number-pad"
                  />
                </View>
              </View>

              <Text style={styles.label}>זריקות תלת (3-Pointers)</Text>
              <View style={styles.row}>
                <View style={styles.halfInput}>
                  <TextInput
                    style={styles.input}
                    placeholder="הצלחות"
                    placeholderTextColor="#9ca3af"
                    value={threeMade}
                    onChangeText={setThreeMade}
                    keyboardType="number-pad"
                  />
                </View>
                <View style={styles.halfInput}>
                  <TextInput
                    style={styles.input}
                    placeholder="ניסיונות"
                    placeholderTextColor="#9ca3af"
                    value={threeAttempted}
                    onChangeText={setThreeAttempted}
                    keyboardType="number-pad"
                  />
                </View>
              </View>

              <Text style={styles.label}>זריקות חופשיות (Free Throws)</Text>
              <View style={styles.row}>
                <View style={styles.halfInput}>
                  <TextInput
                    style={styles.input}
                    placeholder="הצלחות"
                    placeholderTextColor="#9ca3af"
                    value={ftMade}
                    onChangeText={setFtMade}
                    keyboardType="number-pad"
                  />
                </View>
                <View style={styles.halfInput}>
                  <TextInput
                    style={styles.input}
                    placeholder="ניסיונות"
                    placeholderTextColor="#9ca3af"
                    value={ftAttempted}
                    onChangeText={setFtAttempted}
                    keyboardType="number-pad"
                  />
                </View>
              </View>

              <Text style={styles.label}>ריבאונדים (Rebounds)</Text>
              <TextInput
                style={styles.input}
                placeholder="סה״כ ריבאונדים"
                placeholderTextColor="#9ca3af"
                value={reboundsTotal}
                onChangeText={setReboundsTotal}
                keyboardType="number-pad"
              />
              <View style={styles.row}>
                <View style={styles.halfInput}>
                  <TextInput
                    style={styles.input}
                    placeholder="התקפיים (אופציונלי)"
                    placeholderTextColor="#9ca3af"
                    value={reboundsOffensive}
                    onChangeText={setReboundsOffensive}
                    keyboardType="number-pad"
                  />
                </View>
                <View style={styles.halfInput}>
                  <TextInput
                    style={styles.input}
                    placeholder="הגנתיים (אופציונלי)"
                    placeholderTextColor="#9ca3af"
                    value={reboundsDefensive}
                    onChangeText={setReboundsDefensive}
                    keyboardType="number-pad"
                  />
                </View>
              </View>

              <View style={styles.row}>
                <View style={styles.halfInput}>
                  <Text style={styles.label}>אסיסטים</Text>
                  <TextInput
                    style={styles.input}
                    placeholder="0"
                    placeholderTextColor="#9ca3af"
                    value={assists}
                    onChangeText={setAssists}
                    keyboardType="number-pad"
                  />
                </View>
                <View style={styles.halfInput}>
                  <Text style={styles.label}>חטיפות</Text>
                  <TextInput
                    style={styles.input}
                    placeholder="0"
                    placeholderTextColor="#9ca3af"
                    value={steals}
                    onChangeText={setSteals}
                    keyboardType="number-pad"
                  />
                </View>
              </View>

              <View style={styles.row}>
                <View style={styles.halfInput}>
                  <Text style={styles.label}>בלוקים</Text>
                  <TextInput
                    style={styles.input}
                    placeholder="0"
                    placeholderTextColor="#9ca3af"
                    value={blocks}
                    onChangeText={setBlocks}
                    keyboardType="number-pad"
                  />
                </View>
                <View style={styles.halfInput}>
                  <Text style={styles.label}>אובדנים</Text>
                  <TextInput
                    style={styles.input}
                    placeholder="0"
                    placeholderTextColor="#9ca3af"
                    value={turnovers}
                    onChangeText={setTurnovers}
                    keyboardType="number-pad"
                  />
                </View>
              </View>

              <Text style={styles.label}>דקות משחק</Text>
              <TextInput
                style={styles.input}
                placeholder="0"
                placeholderTextColor="#9ca3af"
                value={minutes}
                onChangeText={setMinutes}
                keyboardType="number-pad"
              />
            </View>

            {/* הערות */}
            <View style={styles.section}>
              <View style={styles.sectionTitleRow}>
                <FontAwesome5 name="sticky-note" size={18} color={theme.primary} />
                <Text style={styles.sectionTitle}>הערות</Text>
              </View>
              <TextInput
                style={[styles.input, styles.notesInput]}
                placeholder="הערות על המשחק (אופציונלי)"
                placeholderTextColor="#9ca3af"
                value={notes}
                onChangeText={setNotes}
                multiline
                numberOfLines={4}
              />
            </View>

            {/* כפתורים */}
            <TouchableOpacity
              style={[styles.saveButton, loading && styles.saveButtonDisabled]}
              onPress={handleSave}
              disabled={loading}
            >
              <FontAwesome5 name="save" size={16} color={theme.headerText} />
              <Text style={styles.saveButtonText}>
                {loading ? 'שומר...' : 'שמור משחק'}
              </Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={styles.cancelButton}
              onPress={() => router.back()}
            >
              <Text style={styles.cancelButtonText}>ביטול</Text>
            </TouchableOpacity>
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
  section: {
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
});