import { useRouter } from 'expo-router';
import { StyleSheet, Text, TouchableOpacity, View, BackHandler, Alert, ActivityIndicator, Platform, TextInput, ImageBackground } from 'react-native';
import { FontAwesome, Ionicons } from '@expo/vector-icons';
import { useEffect, useCallback, useState } from 'react';
import { useFocusEffect } from '@react-navigation/native';
import { GoogleAuthProvider, signInWithPopup, createUserWithEmailAndPassword, updateProfile } from 'firebase/auth';
import { useTranslation } from 'react-i18next';
import { auth } from '../config/firebase';
import { signInWithApple, hasCompletedOnboarding, createUserProfileIfNeeded } from '../utils/socialAuth';
import { changeLanguage, getCurrentLanguage } from '../config/i18n';
import { doc, setDoc } from 'firebase/firestore';
import { db } from '../config/firebase';

export default function WelcomeScreen() {
  const router = useRouter();
  const { t } = useTranslation();
  const [loading, setLoading] = useState(false);
  const [loadingProvider, setLoadingProvider] = useState(null); // 'google' | 'apple' | 'facebook' | null
  const [showLanguageDropdown, setShowLanguageDropdown] = useState(false);
  const [currentLanguage, setCurrentLanguage] = useState(getCurrentLanguage());

  // Form state
  const [email, setEmail] = useState('');
  const [name, setName] = useState('');
  const [password, setPassword] = useState('');

  // Redirect to home if user is already logged in
  useFocusEffect(
    useCallback(() => {
      const checkAuth = () => {
        if (auth.currentUser) {
          router.replace('/(tabs)/home');
        }
      };

      checkAuth();

      // Also listen for auth state changes
      const unsubscribe = auth.onAuthStateChanged((user) => {
        if (user) {
          router.replace('/(tabs)/home');
        }
      });

      return () => unsubscribe();
    }, [])
  );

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

  // Handle Google Sign-In using Firebase popup
  const handleGoogleSignIn = async () => {
    // Check if running on web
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
      provider.setCustomParameters({
        prompt: 'select_account'
      });

      console.log('Opening Google Sign-In popup...');
      const result = await signInWithPopup(auth, provider);
      console.log('Google Sign-In successful:', result.user.email);

      // Create user profile in Firestore if needed
      await createUserProfileIfNeeded(result.user);

      // Check if user has completed onboarding
      const completedOnboarding = await hasCompletedOnboarding(result.user.uid);

      if (completedOnboarding) {
        router.replace('/(tabs)/home');
      } else {
        router.replace('/OnboardingScreen');
      }
    } catch (error) {
      console.error('Google Sign-In Error:', error);

      if (error.code === 'auth/popup-closed-by-user') {
        console.log('User closed the popup');
      } else {
        Alert.alert(
          t('welcome.loginError'),
          t('welcome.googleError'),
          [{ text: t('welcome.ok') }]
        );
      }
    } finally {
      setLoading(false);
      setLoadingProvider(null);
    }
  };

  // Handle Apple Sign-In
  const handleAppleSignIn = async () => {
    if (Platform.OS !== 'ios') {
      Alert.alert(
        t('welcome.notAvailable'),
        t('welcome.appleIosOnly'),
        [{ text: t('welcome.ok') }]
      );
      return;
    }

    setLoading(true);
    setLoadingProvider('apple');
    try {
      const userCredential = await signInWithApple();

      // Check if user has completed onboarding
      const completedOnboarding = await hasCompletedOnboarding(userCredential.user.uid);

      if (completedOnboarding) {
        router.replace('/(tabs)/home');
      } else {
        router.replace('/OnboardingScreen');
      }
    } catch (error) {
      if (error.code !== 'ERR_REQUEST_CANCELED') {
        console.error('Apple Sign-In Error:', error);
        Alert.alert(
          t('welcome.loginError'),
          t('welcome.appleError'),
          [{ text: t('welcome.ok') }]
        );
      }
    } finally {
      setLoading(false);
      setLoadingProvider(null);
    }
  };

  // Handle Facebook Sign-In (placeholder)
  const handleFacebookSignIn = async () => {
    Alert.alert(
      t('welcome.comingSoon'),
      t('welcome.facebookSoon'),
      [{ text: t('welcome.ok') }]
    );
  };

  // Handle Email/Password Registration
  const handleRegister = async () => {
    // Trim inputs
    const trimmedEmail = email.trim().toLowerCase();
    const trimmedName = name.trim();

    // Validation
    if (!trimmedEmail || !trimmedName || !password) {
      Alert.alert(t('common.error'), t('validation.fillAllFields'));
      return;
    }

    // Email validation
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(trimmedEmail)) {
      Alert.alert(t('common.error'), 'Please enter a valid email address\nאנא הזן כתובת אימייל תקינה');
      return;
    }

    // Password validation
    if (password.length < 6) {
      Alert.alert(t('common.error'), t('validation.passwordTooShort'));
      return;
    }

    setLoading(true);

    try {
      console.log('📧 Creating account with email:', trimmedEmail);

      // Create user with email/password
      const userCredential = await createUserWithEmailAndPassword(auth, trimmedEmail, password);

      // Update profile with display name
      await updateProfile(userCredential.user, {
        displayName: trimmedName,
      });

      // Create user profile in Firestore
      await setDoc(doc(db, 'users', userCredential.user.uid), {
        email: trimmedEmail,
        displayName: trimmedName,
        createdAt: new Date().toISOString(),
        emailVerified: false,
      });

      console.log('✅ Account created successfully:', userCredential.user.email);

      // Navigate to role selection
      router.replace('/RoleSelectionScreen');
    } catch (error: any) {
      console.error('❌ Registration error:', error.message);

      let errorMessage = t('auth.registerError');
      if (error.code === 'auth/email-already-in-use') {
        errorMessage = t('validation.emailAlreadyInUse');
      } else if (error.code === 'auth/invalid-email') {
        errorMessage = t('validation.invalidEmail');
      } else if (error.code === 'auth/weak-password') {
        errorMessage = t('validation.weakPassword');
      }

      Alert.alert(t('common.error'), errorMessage);
    } finally {
      setLoading(false);
    }
  };

  // Prevent back navigation from Welcome screen
  useEffect(() => {
    const backHandler = BackHandler.addEventListener('hardwareBackPress', () => {
      // Return true to prevent default back behavior
      return true;
    });

    return () => backHandler.remove();
  }, []);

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
          onPress={() => router.push('/GetStartedScreen')}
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
            <Text style={styles.cardTitle}>{t('welcome.title')}</Text>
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
            <Text style={styles.orText}>{t('welcome.socialLogin')}</Text>

            {/* Email Input */}
            <View style={styles.inputContainer}>
              <Text style={[styles.inputLabel, { textAlign: currentLanguage === 'he' ? 'right' : 'left' }]}>{t('auth.email')}</Text>
              <TextInput
                style={styles.input}
                placeholder="name@"
                placeholderTextColor="#C7C7CD"
                keyboardType="email-address"
                autoCapitalize="none"
                textAlign={currentLanguage === 'he' ? 'right' : 'left'}
                value={email}
                onChangeText={setEmail}
                editable={!loading}
              />
            </View>

            {/* Name Input */}
            <View style={styles.inputContainer}>
              <Text style={[styles.inputLabel, { textAlign: currentLanguage === 'he' ? 'right' : 'left' }]}>{t('onboarding.nameLabel')}</Text>
              <TextInput
                style={styles.input}
                placeholder={currentLanguage === 'he' ? 'הכנס שם' : 'Enter name'}
                placeholderTextColor="#C7C7CD"
                textAlign={currentLanguage === 'he' ? 'right' : 'left'}
                value={name}
                onChangeText={setName}
                editable={!loading}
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
                editable={!loading}
              />
            </View>

            {/* Register Button */}
            <TouchableOpacity
              style={[styles.registerButton, loading && styles.registerButtonDisabled]}
              onPress={handleRegister}
              disabled={loading}
            >
              {loading ? (
                <ActivityIndicator size="small" color="#FFFFFF" />
              ) : (
                <Text style={styles.registerButtonText}>{t('auth.register')}</Text>
              )}
            </TouchableOpacity>

            {/* Login Link */}
            <View style={[styles.loginLinkContainer, { flexDirection: currentLanguage === 'he' ? 'row-reverse' : 'row' }]}>
              <Text style={styles.loginText}>{t('auth.alreadyHaveAccount')} </Text>
              <TouchableOpacity onPress={() => router.push('/LoginScreen')}>
                <Text style={styles.loginLink}>{t('auth.loginHere')}</Text>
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
  registerButton: {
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
  registerButtonDisabled: {
    opacity: 0.6,
  },
  registerButtonText: {
    color: '#FFFFFF',
    fontSize: 18,
    fontWeight: 'bold',
  },
  loginLinkContainer: {
    justifyContent: 'center',
    alignItems: 'center',
  },
  loginText: {
    fontSize: 14,
    color: '#9CA3AF',
  },
  loginLink: {
    fontSize: 14,
    color: '#F97316',
    fontWeight: '600',
  },
});
