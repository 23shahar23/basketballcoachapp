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
import { Image } from 'expo-image';
import { LinearGradient } from 'expo-linear-gradient';
import { auth, db } from '../config/firebase';

const detectiveMascot = require('../assets/images/detective-mascot.svg');
const agentMascot = require('../assets/images/agent-mascot.svg');
const babylevelMascot = require('../assets/images/babylevel.svg');
const playerMascot = require('../assets/images/player-mascot.svg');
const averagelevelMascot = require('../assets/images/averagelevel.svg');
const advancelevelMascot = require('../assets/images/advancelevel.svg');
const whatsyourlevelMascot = require('../assets/images/whatsyourlevel.svg');

const { width } = Dimensions.get('window');
const playerWelcomeMascot = require('../assets/images/player-welcome.svg');

type OnboardingData = {
  name: string;
  age: number | null;
  gender: string | null;
  level: string | null;
  goals: string[];
  trainingDays: string[];
  preferredTime: string;
  inviteCode: string;
  teamId: string | null;
  teamName: string | null;
};

export default function OnboardingScreen() {
  const { t } = useTranslation();
  const router = useRouter();
  const [currentStep, setCurrentStep] = useState(0);
  const [data, setData] = useState<OnboardingData>({
    name: '',
    age: null,
    gender: null,
    level: null,
    goals: ['all'],
    trainingDays: [],
    preferredTime: '18:00',
    inviteCode: '',
    teamId: null,
    teamName: null,
  });
  const [validatingCode, setValidatingCode] = useState(false);

  const totalSteps = 6;
  const progressPercentage = ((currentStep + 1) / totalSteps) * 100;

  const handleNext = () => {
    handleNextWithValidation();
  };

  const handleBack = () => {
    if (currentStep > 0) {
      setCurrentStep(currentStep - 1);
    }
  };

  const handleSkip = () => {
    // Save minimal data and continue
    handleComplete();
  };

  const validateInviteCode = async () => {
    const code = data.inviteCode.trim().toUpperCase();
    if (!code) {
      // No code entered, skip team joining
      setData({ ...data, teamId: null, teamName: null });
      return true;
    }

    setValidatingCode(true);
    try {
      const codeDoc = await getDoc(doc(db, 'inviteCodes', code));

      if (!codeDoc.exists()) {
        Alert.alert(t('common.error'), t('onboarding.invalidCode'));
        setValidatingCode(false);
        return false;
      }

      const codeData = codeDoc.data();
      setData({
        ...data,
        teamId: codeData.coachId,
        teamName: codeData.teamName,
      });
      setValidatingCode(false);
      return true;
    } catch (error) {
      console.error('Error validating invite code:', error);
      Alert.alert(t('common.error'), t('onboarding.codeError'));
      setValidatingCode(false);
      return false;
    }
  };

  const handleComplete = async () => {
    const user = auth.currentUser;
    if (!user) return;

    try {
      // Update main user document with onboarding completion
      await setDoc(doc(db, 'users', user.uid), {
        name: data.name || 'Player',
        role: 'player',
        onboardingCompleted: true,
        teamId: data.teamId || null,
        coachId: data.teamId || null,
        updatedAt: new Date().toISOString(),
      }, { merge: true });

      // Save profile data
      await setDoc(doc(db, 'users', user.uid, 'profile', 'info'), {
        name: data.name || 'Player',
        nickname: data.name || 'Player',
        age: data.age || 12,
        gender: data.gender,
        level: data.level || 'beginner',
        goals: data.goals,
        trainingDays: data.trainingDays,
        preferredTime: data.preferredTime,
        isPublic: true,
        completedOnboarding: true,
        createdAt: new Date(),
      });

      // Initialize gamification stats
      await setDoc(doc(db, 'users', user.uid, 'gamification', 'stats'), {
        xp: 0,
        level: 1,
        currentStreak: 0,
        longestStreak: 0,
        lastWorkoutDate: null,
        totalWorkouts: 0,
        totalMinutes: 0,
        streakFreezes: 1, // Give one free freeze
        lastStreakFreezeDate: null,
      });

      // Initialize notification settings
      await setDoc(doc(db, 'users', user.uid, 'notifications', 'settings'), {
        dailyReminder: true,
        reminderTime: data.preferredTime,
        streakAlerts: true,
        friendActivity: true,
        achievementAlerts: true,
        weeklyDigest: true,
        quietHoursStart: '22:00',
        quietHoursEnd: '07:00',
      });

      console.log('✅ Onboarding completed');
      router.replace('/(tabs)/home');
    } catch (error: any) {
      console.error('❌ Error saving onboarding:', error);
      alert(t('onboarding.errorSaving'));
    }
  };

  const toggleGoal = (goal: string) => {
    if (goal === 'all') {
      setData({ ...data, goals: ['all'] });
    } else {
      const filtered = data.goals.filter((g) => g !== 'all');
      if (filtered.includes(goal)) {
        const newGoals = filtered.filter((g) => g !== goal);
        setData({ ...data, goals: newGoals.length ? newGoals : ['all'] });
      } else {
        setData({ ...data, goals: [...filtered, goal] });
      }
    }
  };

  const toggleDay = (day: string) => {
    if (data.trainingDays.includes(day)) {
      setData({
        ...data,
        trainingDays: data.trainingDays.filter((d) => d !== day),
      });
    } else {
      setData({ ...data, trainingDays: [...data.trainingDays, day] });
    }
  };

  const handleNextWithValidation = async () => {
    // If on invite code step, validate before proceeding
    if (currentStep === 2 && data.inviteCode.trim()) {
      const isValid = await validateInviteCode();
      if (!isValid) return;
    }

    if (currentStep < totalSteps - 1) {
      setCurrentStep(currentStep + 1);
    } else {
      handleComplete();
    }
  };

  const canProceed = () => {
    switch (currentStep) {
      case 0:
        return true; // Welcome screen, always can proceed
      case 1:
        return data.name.length >= 2;
      case 2:
        return true; // Invite code is optional
      case 3:
        return data.level !== null;
      case 4:
        return data.goals.length > 0;
      case 5:
        return true; // Training days are optional
      default:
        return false;
    }
  };

  return (
    <View style={styles.container}>
      {/* Progress Bar */}
      <View style={styles.progressBarContainer}>
        <View style={styles.progressBarBg}>
          <View style={[styles.progressBarFill, { width: `${progressPercentage}%` }]} />
        </View>
        <Text style={styles.progressText}>
          {currentStep + 1} / {totalSteps}
        </Text>
      </View>

      {/* Skip Button */}
      <TouchableOpacity style={styles.skipButton} onPress={handleSkip}>
        <Text style={styles.skipText}>{t('onboarding.skip')}</Text>
      </TouchableOpacity>

      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}
      >
        {/* Step 0: Welcome */}
        {currentStep === 0 && (
          <View style={styles.welcomeStepContainer}>
            <Text style={styles.welcomeTitle}>{t('onboarding.step0Title')}</Text>
            <Image
              source={playerWelcomeMascot}
              style={styles.welcomeMascot}
              contentFit="contain"
            />
            <Text style={styles.description}>{t('onboarding.step0Description')}</Text>
          </View>
        )}

        {/* Step 1: Personal Info */}
        {currentStep === 1 && (
          <View style={styles.stepContainer}>
            <Text style={styles.welcomeTitle}>{t('onboarding.step1Title')}</Text>
            <Image
              source={detectiveMascot}
              style={styles.welcomeMascot}
              contentFit="contain"
            />
            <Text style={styles.description}>{t('onboarding.step1Subtitle')}</Text>
            <Text style={styles.subtitleInfo}>{t('onboarding.step1Info')}</Text>

            <View style={styles.inputContainer}>
              <Text style={styles.label}>{t('onboarding.nameLabel')}</Text>
              <TextInput
                style={styles.input}
                placeholder={t('onboarding.namePlaceholder')}
                value={data.name}
                onChangeText={(text) => setData({ ...data, name: text })}
                autoFocus
              />
            </View>

            <View style={styles.inputContainer}>
              <Text style={styles.label}>{t('onboarding.ageLabel')}</Text>
              <View style={styles.ageGrid}>
                {[8, 9, 10, 11, 12, 13, 14, 15, 16].map((age) => (
                  <TouchableOpacity
                    key={age}
                    style={[styles.ageButton, data.age === age && styles.ageButtonSelected]}
                    onPress={() => setData({ ...data, age })}
                  >
                    <Text
                      style={[styles.ageText, data.age === age && styles.ageTextSelected]}
                    >
                      {age}
                    </Text>
                  </TouchableOpacity>
                ))}
              </View>
            </View>

            <View style={styles.inputContainer}>
              <Text style={styles.label}>{t('onboarding.genderLabel')}</Text>
              <View style={styles.genderContainer}>
                <TouchableOpacity
                  style={[styles.genderButton, data.gender === 'male' && styles.genderSelected]}
                  onPress={() => setData({ ...data, gender: 'male' })}
                >
                  <Text style={styles.genderText}>{t('onboarding.male')}</Text>
                </TouchableOpacity>
                <TouchableOpacity
                  style={[styles.genderButton, data.gender === 'female' && styles.genderSelected]}
                  onPress={() => setData({ ...data, gender: 'female' })}
                >
                  <Text style={styles.genderText}>{t('onboarding.female')}</Text>
                </TouchableOpacity>
              </View>
            </View>
          </View>
        )}

        {/* Step 2: Team Invite Code (Optional) */}
        {currentStep === 2 && (
          <View style={styles.stepContainer}>
            <Text style={styles.welcomeTitle}>{t('onboarding.step2InviteTitle')}</Text>
            <Image
              source={agentMascot}
              style={styles.agentMascot}
              contentFit="contain"
            />
            <Text style={styles.description}>{t('onboarding.step2InviteSubtitle')}</Text>

            <View style={styles.inputContainer}>
              <Text style={styles.label}>{t('onboarding.inviteCodeLabel')}</Text>
              <View style={styles.inviteCodeInputContainer}>
                <FontAwesome5 name="ticket-alt" size={20} color="#F97316" style={{ marginRight: 12 }} />
                <TextInput
                  style={styles.inviteCodeInput}
                  placeholder={t('onboarding.inviteCodePlaceholder')}
                  value={data.inviteCode}
                  onChangeText={(text) => setData({ ...data, inviteCode: text.toUpperCase() })}
                  autoCapitalize="characters"
                  maxLength={6}
                />
              </View>
              {data.teamName && (
                <View style={styles.teamFoundContainer}>
                  <FontAwesome5 name="check-circle" size={16} color="#10B981" />
                  <Text style={styles.teamFoundText}>
                    {t('onboarding.joiningTeam')}: {data.teamName}
                  </Text>
                </View>
              )}
            </View>

            <View style={styles.infoBox}>
              <FontAwesome5 name="info-circle" size={16} color="#3B82F6" />
              <Text style={styles.infoText}>
                {t('onboarding.inviteCodeInfo')}
              </Text>
            </View>
          </View>
        )}

        {/* Step 3: Level */}
        {currentStep === 3 && (
          <View style={styles.stepContainer}>
            <Text style={styles.title}>{t('onboarding.step2Title')}</Text>
            <Image
              source={whatsyourlevelMascot}
              style={styles.whatsyourlevelMascot}
              contentFit="contain"
            />
            <Text style={styles.subtitle}>{t('onboarding.step2Subtitle')}</Text>

            <TouchableOpacity
              style={[styles.optionCard, data.level === 'beginner' && styles.optionCardSelected]}
              onPress={() => setData({ ...data, level: 'beginner' })}
            >
              <Image
                source={babylevelMascot}
                style={styles.levelMascotIcon}
                contentFit="contain"
              />
              <View style={styles.optionTextContainer}>
                <Text style={styles.optionTitle}>{t('onboarding.beginnerTitle')}</Text>
                <Text style={styles.optionDescription}>{t('onboarding.beginnerDesc')}</Text>
              </View>
            </TouchableOpacity>

            <TouchableOpacity
              style={[
                styles.optionCard,
                data.level === 'intermediate' && styles.optionCardSelected,
              ]}
              onPress={() => setData({ ...data, level: 'intermediate' })}
            >
              <Image
                source={averagelevelMascot}
                style={{ width: 180, height: 180, marginRight: 16, marginTop: 60, marginLeft: -50 }}
                contentFit="contain"
              />
              <View style={styles.optionTextContainer}>
                <Text style={styles.optionTitle}>{t('onboarding.intermediateTitle')}</Text>
                <Text style={styles.optionDescription}>{t('onboarding.intermediateDesc')}</Text>
              </View>
            </TouchableOpacity>

            <TouchableOpacity
              style={[styles.optionCard, data.level === 'advanced' && styles.optionCardSelected]}
              onPress={() => setData({ ...data, level: 'advanced' })}
            >
              <Image
                source={advancelevelMascot}
                style={{ width: 180, height: 180, marginRight: 16, marginTop: 75, marginLeft: -50 }}
                contentFit="contain"
              />
              <View style={styles.optionTextContainer}>
                <Text style={styles.optionTitle}>{t('onboarding.advancedTitle')}</Text>
                <Text style={styles.optionDescription}>{t('onboarding.advancedDesc')}</Text>
              </View>
            </TouchableOpacity>
          </View>
        )}

        {/* Step 4: Goals */}
        {currentStep === 4 && (
          <View style={styles.stepContainer}>
            <Text style={styles.emoji}>🎯</Text>
            <Text style={styles.title}>{t('onboarding.step3Title')}</Text>
            <Text style={styles.subtitle}>{t('onboarding.step3Subtitle')}</Text>

            <TouchableOpacity
              style={[styles.goalCard, data.goals.includes('all') && styles.goalCardSelected]}
              onPress={() => toggleGoal('all')}
            >
              <Text style={styles.goalText}>{t('onboarding.goalAll')}</Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={[
                styles.goalCard,
                data.goals.includes('shooting') && styles.goalCardSelected,
              ]}
              onPress={() => toggleGoal('shooting')}
            >
              <Text style={styles.goalText}>{t('onboarding.goalShooting')}</Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={[
                styles.goalCard,
                data.goals.includes('dribbling') && styles.goalCardSelected,
              ]}
              onPress={() => toggleGoal('dribbling')}
            >
              <Text style={styles.goalText}>{t('onboarding.goalDribbling')}</Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={[styles.goalCard, data.goals.includes('defense') && styles.goalCardSelected]}
              onPress={() => toggleGoal('defense')}
            >
              <Text style={styles.goalText}>{t('onboarding.goalDefense')}</Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={[styles.goalCard, data.goals.includes('fitness') && styles.goalCardSelected]}
              onPress={() => toggleGoal('fitness')}
            >
              <Text style={styles.goalText}>{t('onboarding.goalFitness')}</Text>
            </TouchableOpacity>
          </View>
        )}

        {/* Step 5: Training Schedule */}
        {currentStep === 5 && (
          <View style={styles.stepContainer}>
            <Text style={styles.emoji}>📅</Text>
            <Text style={styles.title}>{t('onboarding.step4Title')}</Text>
            <Text style={styles.subtitle}>{t('onboarding.step4Subtitle')}</Text>

            <View style={styles.daysContainer}>
              {[
                { key: 'sunday', label: t('onboarding.sunday') },
                { key: 'monday', label: t('onboarding.monday') },
                { key: 'tuesday', label: t('onboarding.tuesday') },
                { key: 'wednesday', label: t('onboarding.wednesday') },
                { key: 'thursday', label: t('onboarding.thursday') },
                { key: 'friday', label: t('onboarding.friday') },
                { key: 'saturday', label: t('onboarding.saturday') },
              ].map((day) => (
                <TouchableOpacity
                  key={day.key}
                  style={[
                    styles.dayButton,
                    data.trainingDays.includes(day.key) && styles.dayButtonSelected,
                  ]}
                  onPress={() => toggleDay(day.key)}
                >
                  <Text
                    style={[
                      styles.dayText,
                      data.trainingDays.includes(day.key) && styles.dayTextSelected,
                    ]}
                  >
                    {day.label}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>

            <View style={styles.inputContainer}>
              <Text style={styles.label}>{t('onboarding.preferredTime')}</Text>
              <View style={styles.timeContainer}>
                {['08:00', '12:00', '16:00', '18:00', '20:00'].map((time) => (
                  <TouchableOpacity
                    key={time}
                    style={[
                      styles.timeButton,
                      data.preferredTime === time && styles.timeButtonSelected,
                    ]}
                    onPress={() => setData({ ...data, preferredTime: time })}
                  >
                    <Text
                      style={[
                        styles.timeText,
                        data.preferredTime === time && styles.timeTextSelected,
                      ]}
                    >
                      {time}
                    </Text>
                  </TouchableOpacity>
                ))}
              </View>
            </View>
          </View>
        )}
      </ScrollView>

      {/* Navigation Buttons */}
      <View style={styles.navigationContainer}>
        {currentStep > 0 && (
          <TouchableOpacity style={styles.backButton} onPress={handleBack}>
            <Text style={styles.backButtonText}>{t('onboarding.back')}</Text>
          </TouchableOpacity>
        )}

        {canProceed() ? (
          <TouchableOpacity
            style={styles.nextButtonWrapper}
            onPress={handleNext}
            activeOpacity={0.8}
          >
            <LinearGradient
              colors={['#FB923C', '#F97316', '#EA580C']}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 0 }}
              style={styles.nextButton}
            >
              <Text style={styles.nextButtonText}>
                {currentStep === totalSteps - 1 ? t('onboarding.finish') : t('onboarding.continue')}
              </Text>
            </LinearGradient>
          </TouchableOpacity>
        ) : (
          <View style={[styles.nextButton, styles.nextButtonDisabled]}>
            <Text style={styles.nextButtonText}>
              {currentStep === totalSteps - 1 ? t('onboarding.finish') : t('onboarding.continue')}
            </Text>
          </View>
        )}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#fff',
  },
  progressBarContainer: {
    paddingTop: 60,
    paddingHorizontal: 20,
    paddingBottom: 15,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  progressBarBg: {
    flex: 1,
    height: 8,
    backgroundColor: '#f0f0f0',
    borderRadius: 4,
    overflow: 'hidden',
  },
  progressBarFill: {
    height: '100%',
    backgroundColor: '#f97316',
    borderRadius: 4,
  },
  progressText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#666',
  },
  skipButton: {
    position: 'absolute',
    top: 60,
    left: 20,
    zIndex: 10,
    padding: 8,
  },
  skipText: {
    fontSize: 16,
    color: '#999',
  },
  scrollView: {
    flex: 1,
  },
  content: {
    padding: 20,
    paddingBottom: 100,
  },
  stepContainer: {
    alignItems: 'center',
  },
  welcomeStepContainer: {
    alignItems: 'center',
    marginTop: -20,
  },
  welcomeTitle: {
    fontSize: 32,
    fontWeight: 'bold',
    color: '#000000',
    marginBottom: 16,
    textAlign: 'center',
  },
  welcomeMascot: {
    width: 280,
    height: 280,
    marginBottom: -120,
  },
  agentMascot: {
    width: 250,
    height: 250,
    marginTop: -40,
    marginBottom: -40,
  },
  emoji: {
    fontSize: 60,
    marginBottom: 20,
  },
  title: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#000000',
    marginBottom: 8,
    textAlign: 'center',
  },
  subtitle: {
    fontSize: 16,
    color: '#666',
    marginBottom: 30,
    textAlign: 'center',
  },
  description: {
    fontSize: 16,
    color: '#333',
    lineHeight: 24,
    textAlign: 'center',
    paddingHorizontal: 10,
  },
  inputContainer: {
    width: '100%',
    marginBottom: 24,
  },
  label: {
    fontSize: 16,
    fontWeight: '600',
    color: '#333',
    marginBottom: 8,
    textAlign: 'right',
  },
  input: {
    borderWidth: 2,
    borderColor: '#f97316',
    borderRadius: 12,
    padding: 16,
    fontSize: 16,
    textAlign: 'right',
  },
  inviteCodeInputContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 2,
    borderColor: '#f97316',
    borderRadius: 12,
    padding: 16,
  },
  inviteCodeInput: {
    flex: 1,
    fontSize: 18,
    fontWeight: 'bold',
    letterSpacing: 2,
    textAlign: 'center',
    fontFamily: 'monospace',
  },
  teamFoundContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginTop: 12,
    padding: 12,
    backgroundColor: '#D1FAE5',
    borderRadius: 8,
  },
  teamFoundText: {
    fontSize: 14,
    color: '#059669',
    fontWeight: '600',
  },
  infoBox: {
    flexDirection: 'row',
    backgroundColor: '#EFF6FF',
    borderRadius: 12,
    padding: 16,
    gap: 12,
    borderWidth: 1,
    borderColor: '#BFDBFE',
    marginTop: 16,
  },
  infoText: {
    flex: 1,
    fontSize: 14,
    color: '#1E40AF',
    lineHeight: 20,
    textAlign: 'right',
  },
  ageGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 10,
  },
  ageButton: {
    width: (width - 60) / 5 - 8,
    paddingVertical: 12,
    borderWidth: 2,
    borderColor: '#ddd',
    borderRadius: 8,
    alignItems: 'center',
  },
  ageButtonSelected: {
    borderColor: '#f97316',
    backgroundColor: '#f97316',
  },
  ageText: {
    fontSize: 16,
    color: '#666',
    fontWeight: '600',
  },
  ageTextSelected: {
    color: '#fff',
  },
  genderContainer: {
    flexDirection: 'row',
    gap: 12,
  },
  genderButton: {
    flex: 1,
    paddingVertical: 16,
    borderWidth: 2,
    borderColor: '#ddd',
    borderRadius: 12,
    alignItems: 'center',
  },
  genderSelected: {
    borderColor: '#f97316',
    backgroundColor: '#f97316',
  },
  genderText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#666',
  },
  optionCard: {
    width: '100%',
    height: 100,
    flexDirection: 'row',
    alignItems: 'center',
    padding: 20,
    borderWidth: 2,
    borderColor: '#ddd',
    borderRadius: 12,
    marginBottom: 12,
    overflow: 'visible',
  },
  optionCardSelected: {
    borderColor: '#f97316',
    backgroundColor: 'transparent',
  },
  optionIcon: {
    fontSize: 30,
    marginRight: 16,
  },
  levelMascotIcon: {
    width: 60,
    height: 60,
    marginRight: 16,
  },
  whatsyourlevelMascot: {
    width: 300,
    height: 300,
    marginTop: -35,
    marginBottom: -135,
  },
  levelScreenMascot: {
    width: 200,
    height: 200,
    marginBottom: 10,
  },
  optionTextContainer: {
    flex: 1,
  },
  optionTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 4,
    textAlign: 'right',
  },
  optionDescription: {
    fontSize: 14,
    color: '#666',
    textAlign: 'right',
  },
  goalCard: {
    width: '100%',
    padding: 20,
    borderWidth: 2,
    borderColor: '#ddd',
    borderRadius: 12,
    marginBottom: 12,
    alignItems: 'center',
  },
  goalCardSelected: {
    borderColor: '#f97316',
    backgroundColor: '#fff5f0',
  },
  goalText: {
    fontSize: 18,
    fontWeight: '600',
    color: '#333',
  },
  daysContainer: {
    width: '100%',
    gap: 10,
    marginBottom: 30,
  },
  dayButton: {
    paddingVertical: 16,
    borderWidth: 2,
    borderColor: '#ddd',
    borderRadius: 12,
    alignItems: 'center',
  },
  dayButtonSelected: {
    borderColor: '#f97316',
    backgroundColor: '#f97316',
  },
  dayText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#666',
  },
  dayTextSelected: {
    color: '#fff',
  },
  timeContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 10,
  },
  timeButton: {
    width: (width - 60) / 3 - 7,
    paddingVertical: 12,
    borderWidth: 2,
    borderColor: '#ddd',
    borderRadius: 8,
    alignItems: 'center',
  },
  timeButtonSelected: {
    borderColor: '#f97316',
    backgroundColor: '#f97316',
  },
  timeText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#666',
  },
  timeTextSelected: {
    color: '#fff',
  },
  navigationContainer: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    flexDirection: 'row',
    padding: 20,
    gap: 12,
    backgroundColor: '#fff',
    borderTopWidth: 1,
    borderTopColor: '#f0f0f0',
  },
  backButton: {
    flex: 1,
    paddingVertical: 16,
    borderWidth: 2,
    borderColor: '#f97316',
    borderRadius: 50,
    alignItems: 'center',
  },
  backButtonText: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#f97316',
  },
  nextButtonWrapper: {
    flex: 2,
    shadowColor: '#F97316',
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.5,
    shadowRadius: 10,
    elevation: 10,
  },
  nextButton: {
    paddingVertical: 16,
    borderRadius: 50,
    alignItems: 'center',
  },
  nextButtonDisabled: {
    flex: 2,
    backgroundColor: '#ddd',
    shadowColor: '#999',
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.3,
    shadowRadius: 5,
    elevation: 5,
  },
  nextButtonText: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#fff',
  },
  mascotContainer: {
    alignItems: 'center',
    marginBottom: 10,
  },
  detectiveMascot: {
    width: 200,
    height: 200,
  },
  subtitleInfo: {
    fontSize: 14,
    color: '#888',
    marginBottom: 20,
    textAlign: 'center',
    paddingHorizontal: 20,
  },
});
