import { useRouter } from 'expo-router';
import { signOut, updateProfile } from 'firebase/auth';
import { useState, useEffect, useRef } from 'react';
import { Alert, ImageBackground, StyleSheet, Text, TouchableOpacity, View, ActivityIndicator, TextInput } from 'react-native';
import { FontAwesome5 } from '@expo/vector-icons';
import { useTranslation } from 'react-i18next';
import { auth } from '../config/firebase';
import {
  generateVerificationCode,
  storeVerificationCode,
  sendVerificationCodeEmail,
  verifyCode,
  formatVerificationCode
} from '../utils/emailVerification';

export default function EmailVerificationScreen() {
  const router = useRouter();
  const { t } = useTranslation();
  const [loading, setLoading] = useState(false);
  const [verifying, setVerifying] = useState(false);
  const [userEmail, setUserEmail] = useState('');
  const [code, setCode] = useState('');
  const codeInputRef = useRef<TextInput>(null);

  useEffect(() => {
    const user = auth.currentUser;
    if (user) {
      setUserEmail(user.email || '');
    } else {
      // No user, redirect to welcome
      router.replace('/WelcomeScreen');
    }
  }, []);

  const handleResendCode = async () => {
    const user = auth.currentUser;
    if (!user) {
      Alert.alert(t('emailVerification.error'), t('emailVerification.userNotLoggedIn'));
      return;
    }

    setLoading(true);
    try {
      // Generate new code
      const newCode = generateVerificationCode();
      console.log('🔢 קוד חדש:', newCode);

      // Store new code
      await storeVerificationCode(user.uid, user.email || '', newCode);

      // Send email
      const emailResult = await sendVerificationCodeEmail(user.email || '', newCode);

      // Show code in alert for testing
      if (emailResult.showCodeInAlert) {
        Alert.alert(
          t('auth.codeSent'),
          `✅ קוד חדש נשלח!\n\n🔢 הקוד שלך:\n\n${emailResult.code}\n\n⚠️ (מצב בדיקה - בגרסה הסופית הקוד יישלח באימייל)`
        );
      } else {
        Alert.alert(
          t('auth.codeSent'),
          t('emailVerification.codeSentSuccess')
        );
      }
    } catch (error: any) {
      console.error('Error resending code:', error);
      Alert.alert(t('emailVerification.error'), t('emailVerification.cannotSendCode'));
    } finally {
      setLoading(false);
    }
  };

  const handleVerifyCode = async () => {
    const user = auth.currentUser;
    if (!user) {
      Alert.alert(t('emailVerification.error'), t('emailVerification.userNotLoggedIn'));
      return;
    }

    if (code.length !== 6) {
      Alert.alert(t('emailVerification.error'), t('emailVerification.enterSixDigits'));
      return;
    }

    setVerifying(true);
    try {
      const result = await verifyCode(user.uid, code);

      if (result.success) {
        // Mark user as verified in Firebase (using displayName as a flag)
        // In production, you'd have a proper "emailVerified" field in Firestore
        await updateProfile(user, {
          displayName: user.displayName || 'verified'
        });

        Alert.alert(
          t('emailVerification.excellent'),
          result.message,
          [
            {
              text: t('emailVerification.continue'),
              onPress: () => router.replace('/RoleSelectionScreen')
            }
          ]
        );
      } else {
        Alert.alert(t('emailVerification.error'), result.message);
      }
    } catch (error) {
      console.error('Error verifying code:', error);
      Alert.alert(t('emailVerification.error'), t('emailVerification.cannotVerifyCode'));
    } finally {
      setVerifying(false);
    }
  };

  const handleSignOut = async () => {
    Alert.alert(
      t('emailVerification.signOut'),
      t('emailVerification.signOutConfirm'),
      [
        { text: t('emailVerification.cancel'), style: 'cancel' },
        {
          text: t('emailVerification.signOut'),
          style: 'destructive',
          onPress: async () => {
            try {
              await signOut(auth);
              router.replace('/WelcomeScreen');
            } catch (error) {
              console.error('Error signing out:', error);
              Alert.alert(t('emailVerification.error'), t('emailVerification.cannotSignOut'));
            }
          }
        }
      ]
    );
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
        <TouchableOpacity style={styles.backButton} onPress={handleSignOut}>
          <FontAwesome5 name="arrow-right" size={20} color="#FFFFFF" />
        </TouchableOpacity>

        {/* Icon */}
        <View style={styles.iconContainer}>
          <FontAwesome5 name="envelope" size={80} color="#F97316" />
        </View>

        {/* Title */}
        <Text style={styles.title}>{t('emailVerification.title')}</Text>
        <Text style={styles.subtitle}>
          {t('emailVerification.subtitle')}
        </Text>
        <Text style={styles.email}>{userEmail}</Text>

        {/* Code Input Card */}
        <View style={styles.codeCard}>
          <Text style={styles.codeLabel}>{t('emailVerification.enterCode')}</Text>
          <TextInput
            ref={codeInputRef}
            style={styles.codeInput}
            placeholder="000000"
            value={code}
            onChangeText={(text) => setCode(text.replace(/[^0-9]/g, '').slice(0, 6))}
            keyboardType="number-pad"
            maxLength={6}
            autoFocus
            textAlign="center"
            returnKeyType="done"
            onSubmitEditing={() => {
              if (code.length === 6) {
                handleVerifyCode();
              }
            }}
          />
          <Text style={styles.codeHint}>
            {code.length}/6 ספרות • {t('emailVerification.codeHint')}
          </Text>
        </View>

        {/* Info Box */}
        <View style={styles.infoBox}>
          <FontAwesome5 name="info-circle" size={16} color="#3B82F6" />
          <Text style={styles.infoText}>
            {t('emailVerification.infoText')}
          </Text>
        </View>

        {/* Action Buttons */}
        <View style={styles.buttonsContainer}>
          <TouchableOpacity
            style={[
              styles.primaryButton,
              code.length !== 6 && styles.buttonDisabled
            ]}
            onPress={handleVerifyCode}
            disabled={verifying || code.length !== 6}
            activeOpacity={code.length === 6 ? 0.7 : 1}
          >
            {verifying ? (
              <ActivityIndicator color="#FFFFFF" />
            ) : (
              <>
                <FontAwesome5 name="check-circle" size={18} color="#FFFFFF" />
                <Text style={styles.primaryButtonText}>
                  {code.length === 6
                    ? t('emailVerification.verifyButton')
                    : `${t('emailVerification.verifyButton')} (${code.length}/6)`
                  }
                </Text>
              </>
            )}
          </TouchableOpacity>

          <TouchableOpacity
            style={[styles.secondaryButton, loading && styles.buttonDisabled]}
            onPress={handleResendCode}
            disabled={loading}
          >
            {loading ? (
              <ActivityIndicator color="#F97316" />
            ) : (
              <>
                <FontAwesome5 name="paper-plane" size={16} color="#F97316" />
                <Text style={styles.secondaryButtonText}>{t('emailVerification.resendButton')}</Text>
              </>
            )}
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.signOutButton}
            onPress={handleSignOut}
          >
            <Text style={styles.signOutText}>{t('emailVerification.backToLogin')}</Text>
          </TouchableOpacity>
        </View>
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
    backgroundColor: 'rgba(0, 0, 0, 0.6)',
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
    marginBottom: 5,
    textShadowColor: 'rgba(0, 0, 0, 0.75)',
    textShadowOffset: { width: 0, height: 1 },
    textShadowRadius: 3,
  },
  email: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#F97316',
    textAlign: 'center',
    marginBottom: 30,
    textShadowColor: '#fff',
    textShadowOffset: { width: -1, height: -1 },
    textShadowRadius: 2,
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
    fontSize: 32,
    fontWeight: 'bold',
    color: '#F97316',
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    borderWidth: 2,
    borderColor: '#F97316',
    padding: 16,
    width: '100%',
    letterSpacing: 10,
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
    marginBottom: 30,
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
  buttonsContainer: {
    width: '100%',
    gap: 12,
  },
  primaryButton: {
    flexDirection: 'row',
    backgroundColor: '#F97316',
    paddingVertical: 16,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 10,
    borderWidth: 2,
    borderColor: '#FFFFFF',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.3,
    shadowRadius: 4,
    elevation: 4,
  },
  primaryButtonText: {
    color: '#FFFFFF',
    fontSize: 18,
    fontWeight: 'bold',
  },
  secondaryButton: {
    flexDirection: 'row',
    backgroundColor: '#FFFFFF',
    paddingVertical: 16,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 10,
    borderWidth: 2,
    borderColor: '#F97316',
  },
  secondaryButtonText: {
    color: '#F97316',
    fontSize: 18,
    fontWeight: 'bold',
  },
  buttonDisabled: {
    opacity: 0.5,
    backgroundColor: '#9CA3AF',
  },
  signOutButton: {
    paddingVertical: 12,
    alignItems: 'center',
  },
  signOutText: {
    color: '#FFFFFF',
    fontSize: 14,
    textDecorationLine: 'underline',
    textShadowColor: 'rgba(0, 0, 0, 0.75)',
    textShadowOffset: { width: 0, height: 1 },
    textShadowRadius: 3,
  },
});
