import { useRouter } from 'expo-router';
import { useState } from 'react';
import {
  Alert,
  ImageBackground,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
  TextInput,
  ActivityIndicator,
} from 'react-native';
import { FontAwesome5 } from '@expo/vector-icons';
import { useTranslation } from 'react-i18next';
import { doc, setDoc, getDoc } from 'firebase/firestore';
import { auth, db } from '../config/firebase';

// Valid coach codes - in production, store these in Firebase
const VALID_COACH_CODES = [
  'COACH2024',
  'PILOT2024',
  'BBALL2024',
];

export default function CoachVerificationScreen() {
  const router = useRouter();
  const { t } = useTranslation();
  const [code, setCode] = useState('');
  const [verifying, setVerifying] = useState(false);

  const handleVerifyCode = async () => {
    if (code.trim().length < 6) {
      Alert.alert(
        t('coachVerification.error'),
        t('coachVerification.enterValidCode')
      );
      return;
    }

    setVerifying(true);
    try {
      const upperCode = code.trim().toUpperCase();

      // Check if code is valid
      if (!VALID_COACH_CODES.includes(upperCode)) {
        Alert.alert(
          t('coachVerification.invalidCode'),
          t('coachVerification.invalidCodeMessage')
        );
        setVerifying(false);
        return;
      }

      // Save user role as coach in Firestore
      const user = auth.currentUser;
      if (!user) {
        Alert.alert(t('coachVerification.error'), t('coachVerification.notLoggedIn'));
        setVerifying(false);
        return;
      }

      // Check if user already has a profile
      const userDocRef = doc(db, 'users', user.uid);
      const userDoc = await getDoc(userDocRef);

      if (userDoc.exists()) {
        // Update existing user with coach role
        await setDoc(userDocRef, {
          ...userDoc.data(),
          role: 'coach',
          coachVerifiedAt: new Date().toISOString(),
          coachVerificationCode: upperCode,
        }, { merge: true });
      } else {
        // Create new user document with coach role
        await setDoc(userDocRef, {
          userId: user.uid,
          email: user.email,
          role: 'coach',
          coachVerifiedAt: new Date().toISOString(),
          coachVerificationCode: upperCode,
          createdAt: new Date().toISOString(),
        });
      }

      // Success! Go to coach onboarding
      Alert.alert(
        t('coachVerification.success'),
        t('coachVerification.successMessage'),
        [
          {
            text: t('coachVerification.continue'),
            onPress: () => router.replace('/CoachOnboardingScreen'),
          },
        ]
      );
    } catch (error) {
      console.error('Error verifying coach code:', error);
      Alert.alert(
        t('coachVerification.error'),
        t('coachVerification.errorMessage')
      );
    } finally {
      setVerifying(false);
    }
  };

  const handleBack = () => {
    router.back();
  };

  return (
    <ImageBackground
      source={require('../assets/images/basketball-hero.jpg')}
      style={styles.backgroundImage}
      resizeMode="cover"
    >
      <View style={styles.overlay} />

      <View style={styles.container}>
        {/* Back Button */}
        <TouchableOpacity style={styles.backButton} onPress={handleBack}>
          <FontAwesome5 name="arrow-right" size={20} color="#FFFFFF" />
        </TouchableOpacity>

        {/* Icon */}
        <View style={styles.iconContainer}>
          <FontAwesome5 name="shield-alt" size={80} color="#F97316" />
        </View>

        {/* Title */}
        <Text style={styles.title}>{t('coachVerification.title')}</Text>
        <Text style={styles.subtitle}>
          {t('coachVerification.subtitle')}
        </Text>

        {/* Code Input Card */}
        <View style={styles.codeCard}>
          <Text style={styles.codeLabel}>
            {t('coachVerification.enterCode')}
          </Text>
          <TextInput
            style={styles.codeInput}
            placeholder="COACH2024"
            value={code}
            onChangeText={setCode}
            autoCapitalize="characters"
            autoCorrect={false}
            maxLength={15}
            autoFocus
            textAlign="center"
          />
          <Text style={styles.codeHint}>
            {t('coachVerification.codeHint')}
          </Text>
        </View>

        {/* Info Box */}
        <View style={styles.infoBox}>
          <FontAwesome5 name="info-circle" size={16} color="#3B82F6" />
          <Text style={styles.infoText}>
            {t('coachVerification.infoText')}
          </Text>
        </View>

        {/* Verify Button */}
        <TouchableOpacity
          style={[
            styles.verifyButton,
            (verifying || code.trim().length < 6) && styles.buttonDisabled,
          ]}
          onPress={handleVerifyCode}
          disabled={verifying || code.trim().length < 6}
        >
          {verifying ? (
            <ActivityIndicator color="#FFFFFF" />
          ) : (
            <>
              <FontAwesome5 name="check-circle" size={18} color="#FFFFFF" />
              <Text style={styles.verifyButtonText}>
                {t('coachVerification.verify')}
              </Text>
            </>
          )}
        </TouchableOpacity>

        {/* Contact Support */}
        <View style={styles.supportBox}>
          <FontAwesome5 name="envelope" size={14} color="#9CA3AF" />
          <Text style={styles.supportText}>
            {t('coachVerification.needCode')}
          </Text>
        </View>
        <Text style={styles.emailText}>shaharxron23@gmail.com</Text>
      </View>
    </ImageBackground>
  );
}

const styles = StyleSheet.create({
  backgroundImage: {
    flex: 1,
    width: '100%',
    height: '100%',
  },
  overlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'rgba(0, 0, 0, 0.7)',
  },
  container: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  backButton: {
    position: 'absolute',
    top: 60,
    right: 20,
    width: 50,
    height: 50,
    borderRadius: 25,
    backgroundColor: 'rgba(249, 115, 22, 0.9)',
    justifyContent: 'center',
    alignItems: 'center',
    zIndex: 10,
  },
  iconContainer: {
    width: 140,
    height: 140,
    borderRadius: 70,
    backgroundColor: 'rgba(255, 255, 255, 0.95)',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 30,
    borderWidth: 5,
    borderColor: '#F97316',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 8,
  },
  title: {
    fontSize: 32,
    fontWeight: 'bold',
    color: '#F97316',
    textAlign: 'center',
    marginBottom: 10,
    textShadowColor: '#fff',
    textShadowOffset: { width: -1, height: -1 },
    textShadowRadius: 2,
  },
  subtitle: {
    fontSize: 16,
    color: '#FFFFFF',
    textAlign: 'center',
    marginBottom: 30,
    paddingHorizontal: 20,
    lineHeight: 22,
    textShadowColor: 'rgba(0, 0, 0, 0.75)',
    textShadowOffset: { width: 0, height: 1 },
    textShadowRadius: 3,
  },
  codeCard: {
    backgroundColor: 'rgba(255, 255, 255, 0.95)',
    borderRadius: 16,
    padding: 20,
    width: '100%',
    marginBottom: 20,
    borderWidth: 2,
    borderColor: '#F97316',
    alignItems: 'center',
  },
  codeLabel: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#1F2937',
    marginBottom: 12,
    textAlign: 'center',
  },
  codeInput: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#F97316',
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    borderWidth: 2,
    borderColor: '#F97316',
    padding: 16,
    width: '100%',
    letterSpacing: 2,
  },
  codeHint: {
    fontSize: 13,
    color: '#6B7280',
    marginTop: 8,
    textAlign: 'center',
  },
  infoBox: {
    flexDirection: 'row',
    backgroundColor: 'rgba(59, 130, 246, 0.2)',
    borderRadius: 12,
    padding: 12,
    width: '100%',
    marginBottom: 20,
    gap: 10,
    borderWidth: 1,
    borderColor: '#3B82F6',
  },
  infoText: {
    fontSize: 13,
    color: '#FFFFFF',
    flex: 1,
    textAlign: 'right',
    textShadowColor: 'rgba(0, 0, 0, 0.5)',
    textShadowOffset: { width: 0, height: 1 },
    textShadowRadius: 2,
  },
  verifyButton: {
    flexDirection: 'row',
    backgroundColor: '#F97316',
    paddingVertical: 16,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 10,
    width: '100%',
    borderWidth: 2,
    borderColor: '#FFFFFF',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.3,
    shadowRadius: 4,
    elevation: 4,
    marginBottom: 30,
  },
  verifyButtonText: {
    color: '#FFFFFF',
    fontSize: 18,
    fontWeight: 'bold',
  },
  buttonDisabled: {
    opacity: 0.4,
  },
  supportBox: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginBottom: 8,
  },
  supportText: {
    fontSize: 14,
    color: '#9CA3AF',
    textShadowColor: 'rgba(0, 0, 0, 0.75)',
    textShadowOffset: { width: 0, height: 1 },
    textShadowRadius: 2,
  },
  emailText: {
    fontSize: 15,
    color: '#F97316',
    fontWeight: 'bold',
    textShadowColor: '#fff',
    textShadowOffset: { width: -1, height: -1 },
    textShadowRadius: 2,
  },
});
