import { useRouter } from 'expo-router';
import { onAuthStateChanged, signOut } from 'firebase/auth';
import { doc, getDoc, setDoc } from 'firebase/firestore';
import { useEffect, useState } from 'react';
import { ActivityIndicator, Alert, KeyboardAvoidingView, Platform, ScrollView, StyleSheet, Text, TextInput, TouchableOpacity, View } from 'react-native';
import { auth, db } from '../config/firebase';

export default function ProfileSetupScreen() {
  const router = useRouter();

  const [name, setName] = useState('');
  const [age, setAge] = useState('');
  const [skillLevel, setSkillLevel] = useState('');
  const [intensity, setIntensity] = useState('');
  const [loading, setLoading] = useState(false);
  const [initialLoading, setInitialLoading] = useState(true);
  const [isEditing, setIsEditing] = useState(false);
  const [currentUser, setCurrentUser] = useState<any>(null);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (user) => {
      if (user) {
        setCurrentUser(user);
        loadProfile(user);
      } else {
        setInitialLoading(false);
      }
    });

    return () => unsubscribe();
  }, []);

  const loadProfile = async (user: any) => {
    if (!user) {
      setInitialLoading(false);
      return;
    }

    try {
      const docRef = doc(db, 'users', user.uid, 'profile', 'info');
      const docSnap = await getDoc(docRef);

      if (docSnap.exists()) {
        const data = docSnap.data();
        setName(data.name || '');
        setAge(data.age?.toString() || '');
        setSkillLevel(data.skillLevel || '');
        setIntensity(data.intensity || '');
        setIsEditing(true);
      }
    } catch (error) {
      console.error('Error loading profile:', error);
    } finally {
      setInitialLoading(false);
    }
  };

  const handleSave = async () => {
    if (!currentUser) {
      Alert.alert('שגיאה', 'אנא התחבר תחילה');
      return;
    }

    if (!name || !age || !skillLevel || !intensity) {
      Alert.alert('שגיאה', 'נא למלא את כל השדות');
      return;
    }

    if (isNaN(Number(age)) || Number(age) < 1 || Number(age) > 100) {
      Alert.alert('שגיאה', 'נא להזין גיל תקין');
      return;
    }

    setLoading(true);

    try {
      const docRef = doc(db, 'users', currentUser.uid, 'profile', 'info');
      await setDoc(docRef, {
        name,
        age: Number(age),
        skillLevel,
        intensity,
        updatedAt: new Date().toISOString()
      });

      Alert.alert('הצלחה! 🎉', 'הפרופיל נשמר בהצלחה');
      router.back();
    } catch (error: any) {
      console.error('Error saving profile:', error);
      Alert.alert('שגיאה', 'אירעה שגיאה בשמירת הפרופיל');
    } finally {
      setLoading(false);
    }
  };

  const handleLogout = async () => {
    try {
      await signOut(auth);
      console.log('✅ התנתקות הצליחה');
      Alert.alert('התנתקת בהצלחה', 'להתראות!');
      router.replace('/WelcomeScreen');
    } catch (error: any) {
      console.error('❌ שגיאה בהתנתקות:', error.message);
      Alert.alert('שגיאה', 'אירעה שגיאה בהתנתקות');
    }
  };

  const intensityOptions = [
    { id: 'light', emoji: '🚶', name: 'קל', description: 'אימון נינוח, מתחילים' },
    { id: 'medium', emoji: '🏃', name: 'בינוני', description: 'אימון סטנדרטי, מאתגר' },
    { id: 'hard', emoji: '💪', name: 'קשה', description: 'אימון אינטנסיבי, מתקדמים' },
  ];

  if (initialLoading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color="#f97316" />
        <Text style={styles.loadingText}>טוען...</Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity
          style={styles.backButtonTop}
          onPress={() => router.back()}
        >
          <Text style={styles.backButtonTopText}>←</Text>
        </TouchableOpacity>
        <View style={styles.headerCenter}>
          <Text style={styles.title}>הפרופיל שלי</Text>
          <Text style={styles.subtitle}>
            {isEditing ? 'ערוך את הפרטים שלך' : 'בוא נכיר אותך!'}
          </Text>
        </View>
        <TouchableOpacity
          style={styles.logoutButton}
          onPress={handleLogout}
        >
          <Text style={styles.logoutButtonText}>התנתק</Text>
        </TouchableOpacity>
      </View>

      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        style={styles.keyboardView}
      >
        <ScrollView
          style={styles.scrollView}
          contentContainerStyle={styles.scrollContent}
          keyboardShouldPersistTaps="handled"
        >

          <View style={styles.formCard}>
            {/* Name */}
            <View style={styles.section}>
              <Text style={styles.label}>📝 שם</Text>
              <TextInput
                style={styles.input}
                placeholder="איך קוראים לך?"
                placeholderTextColor="#9ca3af"
                value={name}
                onChangeText={setName}
              />
            </View>

            {/* Age */}
            <View style={styles.section}>
              <Text style={styles.label}>🎂 גיל</Text>
              <TextInput
                style={styles.input}
                placeholder="בן כמה אתה?"
                placeholderTextColor="#9ca3af"
                value={age}
                onChangeText={setAge}
                keyboardType="number-pad"
              />
            </View>

            {/* Skill Level */}
            <View style={styles.section}>
              <Text style={styles.label}>🏀 רמת מיומנות</Text>
              <View style={styles.optionsRow}>
                <TouchableOpacity
                  style={[
                    styles.optionButton,
                    skillLevel === 'beginner' && styles.optionButtonSelected
                  ]}
                  onPress={() => setSkillLevel('beginner')}
                >
                  <Text style={[
                    styles.optionText,
                    skillLevel === 'beginner' && styles.optionTextSelected
                  ]}>
                    מתחיל
                  </Text>
                </TouchableOpacity>

                <TouchableOpacity
                  style={[
                    styles.optionButton,
                    skillLevel === 'intermediate' && styles.optionButtonSelected
                  ]}
                  onPress={() => setSkillLevel('intermediate')}
                >
                  <Text style={[
                    styles.optionText,
                    skillLevel === 'intermediate' && styles.optionTextSelected
                  ]}>
                    בינוני
                  </Text>
                </TouchableOpacity>

                <TouchableOpacity
                  style={[
                    styles.optionButton,
                    skillLevel === 'advanced' && styles.optionButtonSelected
                  ]}
                  onPress={() => setSkillLevel('advanced')}
                >
                  <Text style={[
                    styles.optionText,
                    skillLevel === 'advanced' && styles.optionTextSelected
                  ]}>
                    מתקדם
                  </Text>
                </TouchableOpacity>
              </View>
            </View>

            {/* Intensity */}
            <View style={styles.section}>
              <Text style={styles.label}>⚡ עצימות אימונים</Text>
              {intensityOptions.map((option) => (
                <TouchableOpacity
                  key={option.id}
                  style={[
                    styles.intensityCard,
                    intensity === option.id && styles.intensityCardSelected
                  ]}
                  onPress={() => setIntensity(option.id)}
                >
                  <Text style={styles.intensityEmoji}>{option.emoji}</Text>
                  <View style={styles.intensityInfo}>
                    <Text style={styles.intensityName}>{option.name}</Text>
                    <Text style={styles.intensityDescription}>{option.description}</Text>
                  </View>
                  {intensity === option.id && (
                    <Text style={styles.checkmark}>✓</Text>
                  )}
                </TouchableOpacity>
              ))}
            </View>

            {/* Save Button */}
            <TouchableOpacity
              style={[
                styles.saveButton,
                loading && styles.saveButtonDisabled
              ]}
              onPress={handleSave}
              disabled={loading}
            >
              <Text style={styles.saveButtonText}>
                {loading ? '⏳ שומר...' : isEditing ? '💾 שמור שינויים' : '🚀 בואו נתחיל!'}
              </Text>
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
    backgroundColor: '#fff',
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#fff',
  },
  loadingText: {
    marginTop: 10,
    fontSize: 16,
    color: '#f97316',
  },
  header: {
    backgroundColor: '#f97316',
    paddingTop: 50,
    paddingBottom: 20,
    paddingHorizontal: 20,
    borderBottomWidth: 3,
    borderBottomColor: '#fff',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  backButtonTop: {
    width: 40,
    height: 40,
    justifyContent: 'center',
    alignItems: 'center',
  },
  backButtonTopText: {
    fontSize: 28,
    color: '#fff',
    fontWeight: 'bold',
  },
  headerCenter: {
    flex: 1,
    alignItems: 'center',
  },
  logoutButton: {
    backgroundColor: '#ef4444',
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 8,
    borderWidth: 2,
    borderColor: '#fff',
  },
  logoutButtonText: {
    fontSize: 14,
    color: '#fff',
    fontWeight: 'bold',
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#fff',
    textAlign: 'center',
  },
  subtitle: {
    fontSize: 14,
    color: '#fff',
    textAlign: 'center',
    marginTop: 4,
  },
  keyboardView: {
    flex: 1,
  },
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    padding: 20,
    paddingBottom: 40,
  },
  formCard: {
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 20,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
    borderWidth: 2,
    borderColor: '#f97316',
  },
  section: {
    marginBottom: 20,
  },
  label: {
    fontSize: 18,
    fontWeight: 'bold',
    marginBottom: 10,
    color: '#f97316',
  },
  input: {
    backgroundColor: '#fff',
    padding: 15,
    borderRadius: 12,
    fontSize: 16,
    color: '#1f2937',
    borderWidth: 2,
    borderColor: '#f97316',
  },
  optionsRow: {
    flexDirection: 'row',
    gap: 10,
  },
  optionButton: {
    flex: 1,
    padding: 15,
    backgroundColor: '#fff',
    borderRadius: 12,
    alignItems: 'center',
    borderWidth: 2,
    borderColor: '#f97316',
  },
  optionButtonSelected: {
    backgroundColor: '#f97316',
    borderColor: '#f97316',
  },
  optionText: {
    fontSize: 16,
    color: '#f97316',
    fontWeight: '600',
  },
  optionTextSelected: {
    color: '#fff',
    fontWeight: 'bold',
  },
  intensityCard: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 15,
    backgroundColor: '#fff',
    borderRadius: 12,
    marginBottom: 10,
    borderWidth: 2,
    borderColor: '#f97316',
  },
  intensityCardSelected: {
    backgroundColor: '#fed7aa',
    borderColor: '#f97316',
  },
  intensityEmoji: {
    fontSize: 32,
    marginRight: 15,
  },
  intensityInfo: {
    flex: 1,
  },
  intensityName: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#f97316',
  },
  intensityDescription: {
    fontSize: 14,
    color: '#666',
  },
  checkmark: {
    fontSize: 24,
    color: '#f97316',
    fontWeight: 'bold',
  },
  saveButton: {
    backgroundColor: '#f97316',
    padding: 18,
    borderRadius: 12,
    alignItems: 'center',
    marginTop: 10,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.25,
    shadowRadius: 4,
    elevation: 5,
    borderBottomWidth: 4,
    borderBottomColor: '#c2410c',
  },
  saveButtonDisabled: {
    backgroundColor: '#9ca3af',
    opacity: 0.6,
  },
  saveButtonText: {
    color: '#fff',
    fontSize: 18,
    fontWeight: 'bold',
  },
});