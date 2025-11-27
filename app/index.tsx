import { Redirect } from 'expo-router';
import { useEffect, useState } from 'react';
import { View, ActivityIndicator, StyleSheet, Text, TouchableOpacity, Alert } from 'react-native';
import { auth, db } from '../config/firebase';
import { onAuthStateChanged } from 'firebase/auth';
import { doc, getDoc } from 'firebase/firestore';
import { Asset } from 'expo-asset';
import AnimatedSplashScreen from './AnimatedSplashScreen';

export default function Index() {
  const [imagesLoaded, setImagesLoaded] = useState(false);
  const [showSplash, setShowSplash] = useState(true);
  const [isLoading, setIsLoading] = useState(true);
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [redirectPath, setRedirectPath] = useState<string>('/GetStartedScreen');
  const [error, setError] = useState(false);

  // Preload all images before showing splash
  useEffect(() => {
    const preloadAllImages = async () => {
      try {
        await Promise.all([
          Asset.fromModule(require('../assets/images/splash-mascot.png')).downloadAsync(),
          Asset.fromModule(require('../assets/images/onboarding-coach.png')).downloadAsync(),
          Asset.fromModule(require('../assets/images/onboarding-progress.png')).downloadAsync(),
          Asset.fromModule(require('../assets/images/onboarding-compete.png')).downloadAsync(),
        ]);
        console.log('All images preloaded');
        setImagesLoaded(true);
      } catch (error) {
        console.log('Error preloading images:', error);
        setImagesLoaded(true); // Continue anyway
      }
    };
    preloadAllImages();
  }, []);

  useEffect(() => {
    // Don't start auth check until splash animation is done
    if (showSplash) return;

    let mounted = true;
    let timeoutId: ReturnType<typeof setTimeout> | undefined;

    // Set a shorter timeout to prevent infinite loading
    const startTimeout = () => {
      timeoutId = setTimeout(() => {
        if (mounted) {
          console.warn('Firebase auth check timed out after 5 seconds');
          setError(true);
          setIsLoading(false);
          setIsAuthenticated(false);
        }
      }, 5000); // 5 second timeout (reduced from 10)
    };

    startTimeout();

    // Listen to authentication state changes
    const unsubscribe = onAuthStateChanged(
      auth,
      async (user) => {
        if (mounted) {
          clearTimeout(timeoutId);

          if (!user) {
            // No user logged in
            setIsAuthenticated(false);
            setRedirectPath('/GetStartedScreen');
            setIsLoading(false);
            setError(false);
            return;
          }

          // User is logged in - check their verification and onboarding status
          try {
            // Check if email verification code was verified
            const verificationDoc = await getDoc(doc(db, 'emailVerifications', user.uid));

            if (verificationDoc.exists()) {
              // Verification code exists but not yet verified - send to verification screen
              setIsAuthenticated(false);
              setRedirectPath('/EmailVerificationScreen');
              setIsLoading(false);
              return;
            }

            // Check user profile for onboarding status
            const userDoc = await getDoc(doc(db, 'users', user.uid));

            if (!userDoc.exists()) {
              // No user profile yet - needs to select role
              setIsAuthenticated(false);
              setRedirectPath('/RoleSelectionScreen');
              setIsLoading(false);
              return;
            }

            const userData = userDoc.data();

            // Check if user has selected a role yet
            if (!userData.role) {
              // No role selected yet - go to role selection
              setIsAuthenticated(false);
              setRedirectPath('/RoleSelectionScreen');
              setIsLoading(false);
              return;
            }

            // Check if user completed onboarding
            if (!userData.onboardingCompleted) {
              // Has role but not onboarded
              if (userData.role === 'coach') {
                setIsAuthenticated(false);
                setRedirectPath('/CoachOnboardingScreen');
              } else {
                setIsAuthenticated(false);
                setRedirectPath('/OnboardingScreen');
              }
              setIsLoading(false);
              return;
            }

            // User is fully set up - go to main app
            setIsAuthenticated(true);

            // Set redirect path based on role
            if (userData.role === 'coach') {
              setRedirectPath('/(coach)/overview');
            } else {
              setRedirectPath('/(tabs)/home');
            }

            setIsLoading(false);
            setError(false);

          } catch (error) {
            console.error('Error checking user status:', error);
            // On error, assume they need to start over
            setIsAuthenticated(false);
            setRedirectPath('/RoleSelectionScreen');
            setIsLoading(false);
          }
        }
      },
      (error) => {
        // Handle auth state change errors
        console.error('Auth state change error:', error);
        if (mounted) {
          clearTimeout(timeoutId);
          setError(true);
          setIsLoading(false);
          setIsAuthenticated(false);
        }
      }
    );

    // Cleanup subscription on unmount
    return () => {
      mounted = false;
      if (timeoutId) clearTimeout(timeoutId);
      unsubscribe();
    };
  }, [showSplash]);

  const handleRetry = () => {
    setIsLoading(true);
    setError(false);
    // Force a re-render which will trigger the useEffect again
  };

  const handleContinue = () => {
    setError(false);
    setIsLoading(false);
    setIsAuthenticated(false);
  };

  // Wait for images to load before showing splash
  if (!imagesLoaded) {
    return (
      <View style={styles.container}>
        <ActivityIndicator size="large" color="#F97316" />
      </View>
    );
  }

  // Show splash screen after images loaded
  if (showSplash) {
    return <AnimatedSplashScreen onFinish={() => setShowSplash(false)} />;
  }

  if (error) {
    return (
      <View style={styles.container}>
        <Text style={styles.errorTitle}>Connection Issue</Text>
        <Text style={styles.errorText}>
          Unable to connect to Firebase.{'\n'}
          Please check your internet connection.
        </Text>
        <TouchableOpacity style={styles.retryButton} onPress={handleRetry}>
          <Text style={styles.retryButtonText}>Retry</Text>
        </TouchableOpacity>
        <TouchableOpacity style={styles.continueButton} onPress={handleContinue}>
          <Text style={styles.continueButtonText}>Continue Anyway</Text>
        </TouchableOpacity>
      </View>
    );
  }

  if (isLoading) {
    return (
      <View style={styles.container}>
        <ActivityIndicator size="large" color="#F97316" />
        <Text style={styles.loadingText}>Loading...</Text>
      </View>
    );
  }

  // Redirect based on authentication state and user status
  return <Redirect href={redirectPath as any} />;
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#F3F4F6',
    padding: 20,
  },
  loadingText: {
    marginTop: 20,
    fontSize: 16,
    color: '#6B7280',
  },
  errorTitle: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#1F2937',
    marginBottom: 10,
    textAlign: 'center',
  },
  errorText: {
    fontSize: 16,
    color: '#6B7280',
    textAlign: 'center',
    marginBottom: 30,
    lineHeight: 24,
  },
  retryButton: {
    backgroundColor: '#F97316',
    paddingHorizontal: 40,
    paddingVertical: 14,
    borderRadius: 12,
    marginBottom: 12,
    minWidth: 200,
  },
  retryButtonText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: 'bold',
    textAlign: 'center',
  },
  continueButton: {
    backgroundColor: '#6B7280',
    paddingHorizontal: 40,
    paddingVertical: 14,
    borderRadius: 12,
    minWidth: 200,
  },
  continueButtonText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: 'bold',
    textAlign: 'center',
  },
});