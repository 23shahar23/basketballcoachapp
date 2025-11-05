import { useRouter } from 'expo-router';
import { doc, setDoc, getDoc } from 'firebase/firestore';
import { useState } from 'react';
import {
  Alert,
  Dimensions,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import { FontAwesome5 } from '@expo/vector-icons';
import { useTranslation } from 'react-i18next';
import { auth, db } from '../config/firebase';

const { width } = Dimensions.get('window');

export default function CoachOnboardingScreen() {
  const { t } = useTranslation();
  const router = useRouter();
  const [currentStep, setCurrentStep] = useState(1);
  const [name, setName] = useState('');
  const [age, setAge] = useState('');
  const [phone, setPhone] = useState('');
  const [experience, setExperience] = useState('');
  const [teamName, setTeamName] = useState('');
  const [loading, setLoading] = useState(false);

  const totalSteps = 2;

  const handleNext = () => {
    // Validate step 1
    if (currentStep === 1) {
      if (!name.trim()) {
        Alert.alert(t('coachOnboarding.error'), t('coachOnboarding.enterName'));
        return;
      }
      if (!age.trim() || isNaN(Number(age)) || Number(age) < 18 || Number(age) > 100) {
        Alert.alert(t('coachOnboarding.error'), t('coachOnboarding.enterValidAge'));
        return;
      }
      if (!phone.trim()) {
        Alert.alert(t('coachOnboarding.error'), t('coachOnboarding.enterPhone'));
        return;
      }
      if (!experience) {
        Alert.alert(t('coachOnboarding.error'), t('coachOnboarding.selectExperience'));
        return;
      }
      setCurrentStep(2);
    }
  };

  const handleBack = () => {
    if (currentStep > 1) {
      setCurrentStep(currentStep - 1);
    }
  };

  const handleComplete = async () => {
    if (!teamName.trim()) {
      Alert.alert(t('coachOnboarding.error'), t('coachOnboarding.enterTeamName'));
      return;
    }

    setLoading(true);
    try {
      const user = auth.currentUser;
      if (!user) {
        Alert.alert(t('coachOnboarding.error'), t('coachOnboarding.notLoggedIn'));
        setLoading(false);
        return;
      }

      // Update user profile with coach info
      const userDocRef = doc(db, 'users', user.uid);

      // Get existing data to preserve role
      const existingDoc = await getDoc(userDocRef);
      const existingData = existingDoc.exists() ? existingDoc.data() : {};

      console.log('📝 Existing user data:', existingData);

      await setDoc(userDocRef, {
        ...existingData,
        name: name.trim(),
        age: Number(age),
        phone: phone.trim(),
        experience: experience,
        teamName: teamName.trim(),
        role: 'coach', // Explicitly set role again
        onboardingCompleted: true,
        updatedAt: new Date().toISOString(),
      });

      console.log('✅ Coach onboarding saved successfully');

      // Success! Go to coach dashboard
      router.replace('/(coach)/overview');
    } catch (error) {
      console.error('Error saving coach profile:', error);
      Alert.alert(
        t('coachOnboarding.error'),
        t('coachOnboarding.errorMessage')
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <View style={styles.container}>
      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        {/* Header */}
        <View style={styles.header}>
          <View style={styles.iconContainer}>
            <FontAwesome5 name="user-tie" size={50} color="#F97316" />
          </View>
          <Text style={styles.title}>{t('coachOnboarding.title')}</Text>
          <Text style={styles.subtitle}>{t('coachOnboarding.subtitle')}</Text>
        </View>

        {/* Progress Bar */}
        <View style={styles.progressContainer}>
          <View style={styles.progressBar}>
            <View style={[styles.progressFill, { width: `${(currentStep / totalSteps) * 100}%` }]} />
          </View>
          <Text style={styles.progressText}>{currentStep} / {totalSteps}</Text>
        </View>

        {/* Step 1: Personal Info */}
        {currentStep === 1 && (
          <View style={styles.formContainer}>
            <View style={styles.inputGroup}>
              <Text style={styles.label}>{t('coachOnboarding.yourName')}</Text>
              <View style={styles.inputContainer}>
                <FontAwesome5 name="user" size={18} color="#F97316" style={styles.inputIcon} />
                <TextInput
                  style={styles.input}
                  placeholder={t('coachOnboarding.namePlaceholder')}
                  value={name}
                  onChangeText={setName}
                  autoFocus
                />
              </View>
            </View>

            <View style={styles.inputGroup}>
              <Text style={styles.label}>{t('coachOnboarding.age')}</Text>
              <View style={styles.inputContainer}>
                <FontAwesome5 name="calendar" size={18} color="#F97316" style={styles.inputIcon} />
                <TextInput
                  style={styles.input}
                  placeholder={t('coachOnboarding.agePlaceholder')}
                  value={age}
                  onChangeText={setAge}
                  keyboardType="number-pad"
                />
              </View>
            </View>

            <View style={styles.inputGroup}>
              <Text style={styles.label}>{t('coachOnboarding.phone')}</Text>
              <View style={styles.inputContainer}>
                <FontAwesome5 name="phone" size={18} color="#F97316" style={styles.inputIcon} />
                <TextInput
                  style={styles.input}
                  placeholder={t('coachOnboarding.phonePlaceholder')}
                  value={phone}
                  onChangeText={setPhone}
                  keyboardType="phone-pad"
                />
              </View>
            </View>

            <View style={styles.inputGroup}>
              <Text style={styles.label}>{t('coachOnboarding.experience')}</Text>
              <View style={styles.optionsRow}>
                {['beginner', 'intermediate', 'advanced'].map((level) => (
                  <TouchableOpacity
                    key={level}
                    style={[
                      styles.optionButton,
                      experience === level && styles.optionButtonSelected
                    ]}
                    onPress={() => setExperience(level)}
                  >
                    <Text style={[
                      styles.optionText,
                      experience === level && styles.optionTextSelected
                    ]}>
                      {t(`coachOnboarding.${level}`)}
                    </Text>
                  </TouchableOpacity>
                ))}
              </View>
            </View>
          </View>
        )}

        {/* Step 2: Team Info */}
        {currentStep === 2 && (
          <View style={styles.formContainer}>
            <View style={styles.inputGroup}>
              <Text style={styles.label}>{t('coachOnboarding.teamName')}</Text>
              <View style={styles.inputContainer}>
                <FontAwesome5 name="users" size={18} color="#F97316" style={styles.inputIcon} />
                <TextInput
                  style={styles.input}
                  placeholder={t('coachOnboarding.teamPlaceholder')}
                  value={teamName}
                  onChangeText={setTeamName}
                  autoFocus
                />
              </View>
            </View>

            <View style={styles.infoBox}>
              <FontAwesome5 name="info-circle" size={16} color="#3B82F6" />
              <Text style={styles.infoText}>
                {t('coachOnboarding.infoText')}
              </Text>
            </View>
          </View>
        )}
      </ScrollView>

      {/* Footer Buttons */}
      <View style={styles.footer}>
        <View style={styles.buttonRow}>
          {currentStep > 1 && (
            <TouchableOpacity
              style={styles.backButton}
              onPress={handleBack}
            >
              <FontAwesome5 name="arrow-left" size={18} color="#F97316" />
              <Text style={styles.backButtonText}>{t('common.back')}</Text>
            </TouchableOpacity>
          )}

          {currentStep < totalSteps ? (
            <TouchableOpacity
              style={[
                styles.continueButton,
                currentStep === 1 && styles.continueButtonFull,
                (!name.trim() || !age.trim() || !phone.trim() || !experience) && styles.buttonDisabled,
              ]}
              onPress={handleNext}
              disabled={!name.trim() || !age.trim() || !phone.trim() || !experience}
            >
              <Text style={styles.continueButtonText}>{t('common.continue')}</Text>
              <FontAwesome5 name="arrow-right" size={18} color="#FFFFFF" />
            </TouchableOpacity>
          ) : (
            <TouchableOpacity
              style={[
                styles.continueButton,
                (!teamName.trim() || loading) && styles.buttonDisabled,
              ]}
              onPress={handleComplete}
              disabled={!teamName.trim() || loading}
            >
              <Text style={styles.continueButtonText}>
                {loading ? t('coachOnboarding.saving') : t('coachOnboarding.complete')}
              </Text>
              {!loading && <FontAwesome5 name="check" size={18} color="#FFFFFF" />}
            </TouchableOpacity>
          )}
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F9FAFB',
  },
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    padding: 20,
    paddingBottom: 100,
  },
  header: {
    alignItems: 'center',
    marginTop: 40,
    marginBottom: 30,
  },
  iconContainer: {
    width: 100,
    height: 100,
    borderRadius: 50,
    backgroundColor: '#FFF7ED',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 20,
    borderWidth: 3,
    borderColor: '#F97316',
  },
  title: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#1F2937',
    textAlign: 'center',
    marginBottom: 8,
  },
  subtitle: {
    fontSize: 15,
    color: '#6B7280',
    textAlign: 'center',
    paddingHorizontal: 20,
  },
  progressContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 30,
    gap: 12,
  },
  progressBar: {
    flex: 1,
    height: 8,
    backgroundColor: '#E5E7EB',
    borderRadius: 4,
    overflow: 'hidden',
  },
  progressFill: {
    height: '100%',
    backgroundColor: '#F97316',
    borderRadius: 4,
  },
  progressText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#6B7280',
  },
  formContainer: {
    gap: 24,
  },
  inputGroup: {
    gap: 8,
  },
  label: {
    fontSize: 16,
    fontWeight: '600',
    color: '#1F2937',
  },
  inputContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    borderWidth: 2,
    borderColor: '#E5E7EB',
    paddingHorizontal: 16,
  },
  inputIcon: {
    marginRight: 12,
  },
  input: {
    flex: 1,
    paddingVertical: 16,
    fontSize: 16,
    color: '#1F2937',
  },
  infoBox: {
    flexDirection: 'row',
    backgroundColor: '#EFF6FF',
    borderRadius: 12,
    padding: 16,
    gap: 12,
    borderWidth: 1,
    borderColor: '#BFDBFE',
    marginTop: 10,
  },
  infoText: {
    flex: 1,
    fontSize: 14,
    color: '#1E40AF',
    lineHeight: 20,
    textAlign: 'right',
  },
  footer: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    padding: 20,
    backgroundColor: '#FFFFFF',
    borderTopWidth: 1,
    borderTopColor: '#E5E7EB',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: -2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 5,
  },
  buttonRow: {
    flexDirection: 'row',
    gap: 12,
  },
  backButton: {
    flexDirection: 'row',
    backgroundColor: '#FFFFFF',
    paddingVertical: 16,
    paddingHorizontal: 24,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 10,
    borderWidth: 2,
    borderColor: '#F97316',
  },
  backButtonText: {
    color: '#F97316',
    fontSize: 18,
    fontWeight: 'bold',
  },
  continueButton: {
    flex: 1,
    flexDirection: 'row',
    backgroundColor: '#F97316',
    paddingVertical: 16,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 10,
  },
  continueButtonFull: {
    flex: 1,
  },
  continueButtonText: {
    color: '#FFFFFF',
    fontSize: 18,
    fontWeight: 'bold',
  },
  buttonDisabled: {
    opacity: 0.4,
  },
  optionsRow: {
    flexDirection: 'row',
    gap: 10,
  },
  optionButton: {
    flex: 1,
    padding: 12,
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    alignItems: 'center',
    borderWidth: 2,
    borderColor: '#E5E7EB',
  },
  optionButtonSelected: {
    backgroundColor: '#F97316',
    borderColor: '#F97316',
  },
  optionText: {
    fontSize: 14,
    color: '#6B7280',
    fontWeight: '600',
  },
  optionTextSelected: {
    color: '#FFFFFF',
    fontWeight: 'bold',
  },
});
