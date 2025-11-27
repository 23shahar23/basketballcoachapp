import { useRouter } from 'expo-router';
import { signInWithEmailAndPassword, GoogleAuthProvider, signInWithPopup } from 'firebase/auth';
import { doc, getDoc } from 'firebase/firestore';
import { useState, useEffect } from 'react';
import { Alert, ImageBackground, Platform, StyleSheet, Text, TextInput, TouchableOpacity, View, ActivityIndicator } from 'react-native';
import { useTranslation } from 'react-i18next';
import { FontAwesome, Ionicons } from '@expo/vector-icons';
import { auth, db } from '../config/firebase';
import { signInWithApple, createUserProfileIfNeeded } from '../utils/socialAuth';
import { changeLanguage, getCurrentLanguage } from '../config/i18n';
import {
  generateVerificationCode,
  storeVerificationCode,
  sendVerificationCodeEmail,
  formatVerificationCode
} from '../utils/emailVerification';

export default function LoginScreen() {
  const router = useRouter();
  const { t } = useTranslation();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [loadingProvider, setLoadingProvider] = useState(null); // 'google' | 'apple' | 'facebook' | null
  const [showLanguageDropdown, setShowLanguageDropdown] = useState(false);
  const [currentLanguage, setCurrentLanguage] = useState(getCurrentLanguage());

  // Language change handler
  const handleLanguageChange = async (language: string) => {
    try {
      await changeLanguage(language);
      setCurrentLanguage(language);
      setShowLanguageDropdown(false);
    } catch (error) {
      console.error('Error changing language:', error);
    }
  };

  // Handle Google Sign-In
  const handleGoogleSignIn = async () => {
    if (Platform.OS !== 'web') {
      Alert.alert(
        t('welcome.notAvailable'),
        t('welcome.googleWebOnly'),
        [{ text: t('welcome.ok') }]
      );
      return;
    }

    setLoading(true);
    setLoadingProvider('google');

    try {
      const provider = new GoogleAuthProvider();
      provider.setCustomParameters({ prompt: 'select_account' });
      const result = await signInWithPopup(auth, provider);
      await createUserProfileIfNeeded(result.user);
      router.replace('/(tabs)/home');
    } catch (error) {
      if (error.code !== 'auth/popup-closed-by-user') {
        Alert.alert(t('welcome.loginError'), t('welcome.googleError'), [{ text: t('welcome.ok') }]);
      }
    } finally {
      setLoading(false);
      setLoadingProvider(null);
    }
  };

  // Handle Apple Sign-In
  const handleAppleSignIn = async () => {
    if (Platform.OS !== 'ios') {
      Alert.alert(t('welcome.notAvailable'), t('welcome.appleIosOnly'), [{ text: t('welcome.ok') }]);
      return;
    }

    setLoading(true);
    setLoadingProvider('apple');
    try {
      await signInWithApple();
      router.replace('/(tabs)/home');
    } catch (error) {
      if (error.code !== 'ERR_REQUEST_CANCELED') {
        Alert.alert(t('welcome.loginError'), t('welcome.appleError'), [{ text: t('welcome.ok') }]);
      }
    } finally {
      setLoading(false);
      setLoadingProvider(null);
    }
  };

  // Handle Facebook Sign-In (placeholder)
  const handleFacebookSignIn = async () => {
    Alert.alert(t('welcome.comingSoon'), t('welcome.facebookSoon'), [{ text: t('welcome.ok') }]);
  };

  const handleLogin = async () => {
    // Trim email to remove any whitespace
    const trimmedEmail = email.trim().toLowerCase();

    if (!trimmedEmail || !password) {
      Alert.alert(t('common.error'), t('validation.fillAllFields'));
      return;
    }

    setLoading(true);

    try {
      const userCredential = await signInWithEmailAndPassword(auth, trimmedEmail, password);

      // Check if email verification code exists (user hasn't verified yet)
      const verificationDoc = await getDoc(doc(db, 'emailVerifications', userCredential.user.uid));

      if (verificationDoc.exists()) {
        // User hasn't verified their email yet
        Alert.alert(
          t('auth.verificationRequired'),
          t('auth.emailNotVerified'),
          [
            {
              text: t('auth.sendNewCode'),
              onPress: async () => {
                try {
                  const newCode = generateVerificationCode();
                  await storeVerificationCode(userCredential.user.uid, userCredential.user.email || '', newCode);
                  await sendVerificationCodeEmail(userCredential.user.email || '', newCode);
                  Alert.alert(
                    t('auth.codeSent'),
                    t('auth.newCodeSent', { code: formatVerificationCode(newCode) }),
                    [{ text: t('common.ok'), onPress: () => router.replace('/EmailVerificationScreen') }]
                  );
                } catch (err) {
                  console.error('Error sending verification:', err);
                  Alert.alert(t('common.error'), t('auth.cannotSendCode'));
                }
              }
            },
            {
              text: t('auth.continueToVerification'),
              onPress: () => router.replace('/EmailVerificationScreen')
            }
          ]
        );
        setLoading(false);
        return;
      }

      // Check user profile and role
      const userDocRef = doc(db, 'users', userCredential.user.uid);
      const userDocSnap = await getDoc(userDocRef);

      if (!userDocSnap.exists()) {
        // No profile - needs to select role
        Alert.alert(t('auth.loginSuccess'), t('auth.completeProfile'));
        router.replace('/RoleSelectionScreen');
        setLoading(false);
        return;
      }

      const userData = userDocSnap.data();

      // Check if user has selected a role yet
      if (!userData.role) {
        // No role selected yet - go to role selection
        router.replace('/RoleSelectionScreen');
        setLoading(false);
        return;
      }

      // Check if onboarding is complete
      if (!userData.onboardingCompleted) {
        // Has role but needs onboarding
        if (userData.role === 'coach') {
          router.replace('/CoachOnboardingScreen');
        } else {
          router.replace('/OnboardingScreen');
        }
        setLoading(false);
        return;
      }

      // User is fully set up - redirect based on role
      Alert.alert(t('auth.loginSuccess'), t('auth.loginSuccessMessage'));

      if (userData.role === 'coach') {
        router.replace('/(coach)/overview');
      } else {
        router.replace('/(tabs)/home');
      }
    } catch (error: any) {
      console.error('❌ שגיאה בכניסה:', error.message);

      let errorMessage = t('auth.loginError');
      if (error.code === 'auth/user-not-found') {
        errorMessage = t('auth.userNotFound');
      } else if (error.code === 'auth/wrong-password') {
        errorMessage = t('auth.wrongPassword');
      } else if (error.code === 'auth/invalid-email') {
        errorMessage = t('validation.invalidEmail');
      } else if (error.code === 'auth/invalid-credential') {
        errorMessage = t('auth.invalidCredentials');
      }

      Alert.alert(t('common.error'), errorMessage);
    } finally {
      setLoading(false);
    }
  };

  return (
    <View style={styles.container}>
      {/* Orange curved top section with mascot background */}
      <ImageBackground
        source={require('../assets/images/welcome-mascot-bg.png')}
        style={styles.topCurvedSection}
        resizeMode="contain"
        imageStyle={{ position: 'absolute', top: '20%', width: '100%', height: '60%', borderBottomLeftRadius: 50, borderBottomRightRadius: 50 }}
      >
        {/* Back Arrow */}
        <TouchableOpacity
          style={styles.backArrowTop}
          onPress={() => router.push('/WelcomeScreen')}
        >
          <Ionicons name="arrow-back" size={28} color="#FFFFFF" />
        </TouchableOpacity>

        {/* Language Selector Button */}
        <TouchableOpacity
          style={styles.languageSelectorButton}
          onPress={() => setShowLanguageDropdown(!showLanguageDropdown)}
        >
          <Ionicons name="globe-outline" size={24} color="#FFFFFF" />
          <Text style={styles.languageSelectorText}>
            {currentLanguage === 'he' ? 'עברית' : 'English'}
          </Text>
          <Ionicons name="chevron-down" size={20} color="#FFFFFF" />
        </TouchableOpacity>

        {/* Language Dropdown */}
        {showLanguageDropdown && (
          <View style={styles.languageDropdown}>
            <TouchableOpacity
              style={[
                styles.languageDropdownOption,
                currentLanguage === 'he' && styles.languageDropdownOptionSelected,
              ]}
              onPress={() => handleLanguageChange('he')}
            >
              <Text style={styles.languageFlag}>🇮🇱</Text>
              <Text style={styles.languageDropdownText}>עברית</Text>
              {currentLanguage === 'he' && (
                <FontAwesome name="check" size={16} color="#FF7B00" />
              )}
            </TouchableOpacity>

            <TouchableOpacity
              style={[
                styles.languageDropdownOption,
                currentLanguage === 'en' && styles.languageDropdownOptionSelected,
              ]}
              onPress={() => handleLanguageChange('en')}
            >
              <Text style={styles.languageFlag}>🇺🇸</Text>
              <Text style={styles.languageDropdownText}>English</Text>
              {currentLanguage === 'en' && (
                <FontAwesome name="check" size={16} color="#FF7B00" />
              )}
            </TouchableOpacity>
          </View>
        )}
      </ImageBackground>

      {/* White card content */}
      <View style={styles.cardContainer}>
        <View style={styles.card}>
          {/* Title with gray background */}
          <View style={styles.titleBar}>
            <Text style={styles.cardTitle}>{t('auth.welcomeBack')}</Text>
          </View>

          {/* White content area */}
          <View style={styles.whiteContentArea}>
            {/* Social Login Buttons */}
            <View style={styles.socialButtonsContainer}>
              <TouchableOpacity
                style={[styles.socialButton, loading && loadingProvider === 'google' && styles.socialButtonDisabled]}
                onPress={handleGoogleSignIn}
                disabled={loading}
              >
                {loading && loadingProvider === 'google' ? (
                  <ActivityIndicator size="small" color="#DB4437" />
                ) : (
                  <FontAwesome name="google" size={24} color="#DB4437" />
                )}
              </TouchableOpacity>

              <TouchableOpacity
                style={[styles.socialButton, loading && loadingProvider === 'facebook' && styles.socialButtonDisabled]}
                onPress={handleFacebookSignIn}
                disabled={loading}
              >
                {loading && loadingProvider === 'facebook' ? (
                  <ActivityIndicator size="small" color="#1877F2" />
                ) : (
                  <FontAwesome name="facebook" size={24} color="#1877F2" />
                )}
              </TouchableOpacity>

              <TouchableOpacity
                style={[styles.socialButton, loading && loadingProvider === 'apple' && styles.socialButtonDisabled]}
                onPress={handleAppleSignIn}
                disabled={loading}
              >
                {loading && loadingProvider === 'apple' ? (
                  <ActivityIndicator size="small" color="#000000" />
                ) : (
                  <FontAwesome name="apple" size={24} color="#000000" />
                )}
              </TouchableOpacity>
            </View>

            {/* Divider text */}
            <Text style={styles.orText}>{currentLanguage === 'he' ? 'או התחבר באמצעות אימייל' : 'Or login with email'}</Text>

            {/* Email Input */}
            <View style={styles.inputContainer}>
              <Text style={[styles.inputLabel, { textAlign: currentLanguage === 'he' ? 'right' : 'left' }]}>{t('auth.email')}</Text>
              <TextInput
                style={styles.input}
                placeholder="your@email.com"
                placeholderTextColor="#C7C7CD"
                keyboardType="email-address"
                autoCapitalize="none"
                textAlign={currentLanguage === 'he' ? 'right' : 'left'}
                value={email}
                onChangeText={setEmail}
              />
            </View>

            {/* Password Input */}
            <View style={styles.inputContainer}>
              <Text style={[styles.inputLabel, { textAlign: currentLanguage === 'he' ? 'right' : 'left' }]}>{t('auth.password')}</Text>
              <TextInput
                style={styles.input}
                placeholder={currentLanguage === 'he' ? 'הכנס סיסמה' : 'Enter password'}
                placeholderTextColor="#C7C7CD"
                secureTextEntry
                textAlign={currentLanguage === 'he' ? 'right' : 'left'}
                value={password}
                onChangeText={setPassword}
              />
            </View>

            {/* Login Button */}
            <TouchableOpacity
              style={styles.loginButton}
              onPress={handleLogin}
              disabled={loading}
            >
              <Text style={styles.loginButtonText}>{loading ? t('auth.loggingIn') : t('auth.login')}</Text>
            </TouchableOpacity>

            {/* Register Link */}
            <View style={[styles.registerLinkContainer, { flexDirection: currentLanguage === 'he' ? 'row-reverse' : 'row' }]}>
              <Text style={styles.registerText}>{t('auth.dontHaveAccount')} </Text>
              <TouchableOpacity onPress={() => router.push('/WelcomeScreen')}>
                <Text style={styles.registerLink}>{t('auth.registerHere')}</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F3F4F6',
  },
  topCurvedSection: {
    height: '40%',
    backgroundColor: '#FF7B00',
    borderBottomLeftRadius: 50,
    borderBottomRightRadius: 50,
    position: 'relative',
  },
  backArrowTop: {
    position: 'absolute',
    top: 50,
    left: 20,
    width: 40,
    height: 40,
    justifyContent: 'center',
    alignItems: 'center',
  },
  languageSelectorButton: {
    position: 'absolute',
    top: 50,
    right: 20,
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 25,
    gap: 8,
  },
  languageSelectorText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '600',
  },
  languageDropdown: {
    position: 'absolute',
    top: 95,
    right: 20,
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.15,
    shadowRadius: 8,
    elevation: 5,
    minWidth: 150,
  },
  languageDropdownOption: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 12,
    paddingHorizontal: 16,
    gap: 10,
  },
  languageDropdownOptionSelected: {
    backgroundColor: '#FFF7ED',
  },
  languageFlag: {
    fontSize: 20,
  },
  languageDropdownText: {
    fontSize: 16,
    fontWeight: '500',
    color: '#1F2937',
    flex: 1,
  },
  cardContainer: {
    flex: 1,
    marginTop: -100,
  },
  card: {
    backgroundColor: '#F3F4F6',
    borderTopLeftRadius: 60,
    borderTopRightRadius: 60,
    borderBottomLeftRadius: 60,
    borderBottomRightRadius: 60,
    paddingTop: 0,
    paddingHorizontal: 0,
    paddingBottom: 0,
    flex: 1,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.1,
    shadowRadius: 20,
    elevation: 10,
  },
  titleBar: {
    backgroundColor: '#F3F4F6',
    paddingVertical: 10,
    paddingHorizontal: 30,
    marginBottom: 5,
    borderTopLeftRadius: 60,
    borderTopRightRadius: 60,
  },
  whiteContentArea: {
    backgroundColor: '#FFFFFF',
    paddingHorizontal: 30,
    paddingTop: 30,
    paddingBottom: 30,
    borderTopLeftRadius: 50,
    borderTopRightRadius: 50,
    flex: 1,
  },
  cardTitle: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#6B7280',
    textAlign: 'center',
  },
  socialButtonsContainer: {
    flexDirection: 'row',
    justifyContent: 'center',
    gap: 20,
    marginBottom: 20,
    marginTop: 10,
  },
  socialButton: {
    width: 60,
    height: 60,
    backgroundColor: '#F3F4F6',
    borderRadius: 15,
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 3,
    elevation: 2,
  },
  socialButtonDisabled: {
    opacity: 0.6,
  },
  orText: {
    fontSize: 14,
    color: '#9CA3AF',
    textAlign: 'center',
    marginBottom: 10,
  },
  inputContainer: {
    marginBottom: 15,
  },
  inputLabel: {
    fontSize: 14,
    color: '#F97316',
    marginBottom: 8,
    fontWeight: '500',
  },
  input: {
    backgroundColor: '#FFFFFF',
    borderWidth: 2,
    borderColor: '#F97316',
    borderRadius: 12,
    paddingHorizontal: 15,
    paddingVertical: 15,
    fontSize: 16,
    color: '#000000',
  },
  loginButton: {
    backgroundColor: '#F97316',
    paddingVertical: 18,
    borderRadius: 30,
    alignItems: 'center',
    marginTop: 10,
    marginBottom: 20,
    shadowColor: '#F97316',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 5,
  },
  loginButtonText: {
    color: '#FFFFFF',
    fontSize: 18,
    fontWeight: 'bold',
  },
  registerLinkContainer: {
    justifyContent: 'center',
    alignItems: 'center',
  },
  registerText: {
    fontSize: 14,
    color: '#9CA3AF',
  },
  registerLink: {
    fontSize: 14,
    color: '#F97316',
    fontWeight: '600',
  },
});