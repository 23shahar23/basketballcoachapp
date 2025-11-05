import * as WebBrowser from 'expo-web-browser';
import * as Google from 'expo-auth-session/providers/google';
import * as AppleAuthentication from 'expo-apple-authentication';
import { GoogleAuthProvider, OAuthProvider, signInWithCredential } from 'firebase/auth';
import { auth, db } from '../config/firebase';
import { doc, setDoc, getDoc } from 'firebase/firestore';
import { Platform } from 'react-native';

// Required for expo-auth-session to work properly
WebBrowser.maybeCompleteAuthSession();

/**
 * Sign in with Google using Expo AuthSession (works with Expo Go)
 * @param {string} idToken - ID token from Google authentication
 * @returns {Promise<Object>} User credential
 */
export const signInWithGoogleToken = async (idToken) => {
  try {
    // Create a Google credential with the token
    const googleCredential = GoogleAuthProvider.credential(idToken);

    // Sign in to Firebase with the Google credential
    const userCredential = await signInWithCredential(auth, googleCredential);

    // Create user profile in Firestore if it doesn't exist
    await createUserProfileIfNeeded(userCredential.user);

    return userCredential;
  } catch (error) {
    console.error('Google Sign-In Error:', error);
    throw error;
  }
};

/**
 * Sign in with Apple (iOS only)
 * @returns {Promise<Object>} User credential
 */
export const signInWithApple = async () => {
  try {
    // Check if Apple Authentication is available
    const isAvailable = await AppleAuthentication.isAvailableAsync();
    if (!isAvailable) {
      throw new Error('Apple Sign-In is not available on this device');
    }

    // Request Apple authentication
    const credential = await AppleAuthentication.signInAsync({
      requestedScopes: [
        AppleAuthentication.AppleAuthenticationScope.FULL_NAME,
        AppleAuthentication.AppleAuthenticationScope.EMAIL,
      ],
    });

    // Create an OAuth credential with the Apple ID token
    const { identityToken } = credential;
    const provider = new OAuthProvider('apple.com');
    const appleCredential = provider.credential({
      idToken: identityToken,
    });

    // Sign in to Firebase with the Apple credential
    const userCredential = await signInWithCredential(auth, appleCredential);

    // If this is a new user and we got their full name from Apple, save it
    if (credential.fullName) {
      const { givenName, familyName } = credential.fullName;
      const fullName = `${givenName || ''} ${familyName || ''}`.trim();

      if (fullName) {
        await updateUserProfile(userCredential.user.uid, { name: fullName });
      }
    }

    // Create user profile in Firestore if it doesn't exist
    await createUserProfileIfNeeded(userCredential.user);

    return userCredential;
  } catch (error) {
    if (error.code === 'ERR_REQUEST_CANCELED') {
      // User canceled the sign-in flow
      console.log('User canceled Apple Sign-In');
    } else {
      console.error('Apple Sign-In Error:', error);
    }
    throw error;
  }
};

/**
 * Sign out from Google (no special handling needed with Expo AuthSession)
 */
export const signOutGoogle = async () => {
  // With expo-auth-session, we just need to sign out from Firebase
  // No additional cleanup needed
  console.log('Google sign-out: Using Firebase signOut only');
};

/**
 * Create user profile in Firestore if it doesn't exist
 * @param {Object} user - Firebase user object
 */
export const createUserProfileIfNeeded = async (user) => {
  try {
    const userRef = doc(db, 'users', user.uid);
    const userSnap = await getDoc(userRef);

    if (!userSnap.exists()) {
      // Create basic user document
      await setDoc(userRef, {
        email: user.email,
        createdAt: new Date(),
        lastLogin: new Date(),
        isPremium: false,
        subscriptionExpiry: null,
      });

      // Create profile subcollection
      const profileRef = doc(db, 'users', user.uid, 'profile', 'info');
      await setDoc(profileRef, {
        name: user.displayName || '',
        nickname: '',
        age: null,
        gender: null,
        level: 'beginner',
        goals: [],
        trainingDays: [],
        preferredTime: '18:00',
        avatar: user.photoURL || null,
        isPublic: false,
        completedOnboarding: false,
      });

      // Create gamification stats
      const statsRef = doc(db, 'users', user.uid, 'gamification', 'stats');
      await setDoc(statsRef, {
        xp: 0,
        level: 1,
        currentStreak: 0,
        longestStreak: 0,
        lastWorkoutDate: null,
        totalWorkouts: 0,
        totalMinutes: 0,
        streakFreezes: 0,
        lastStreakFreezeDate: null,
      });

      console.log('Created new user profile for:', user.email);
    } else {
      // Update last login
      await setDoc(userRef, { lastLogin: new Date() }, { merge: true });
    }
  } catch (error) {
    console.error('Error creating user profile:', error);
    throw error;
  }
};

/**
 * Update user profile information
 * @param {string} userId - User ID
 * @param {Object} profileData - Profile data to update
 */
const updateUserProfile = async (userId, profileData) => {
  try {
    const profileRef = doc(db, 'users', userId, 'profile', 'info');
    await setDoc(profileRef, profileData, { merge: true });
  } catch (error) {
    console.error('Error updating user profile:', error);
    throw error;
  }
};

/**
 * Check if user has completed onboarding
 * @param {string} userId - User ID
 * @returns {Promise<boolean>}
 */
export const hasCompletedOnboarding = async (userId) => {
  try {
    const profileRef = doc(db, 'users', userId, 'profile', 'info');
    const profileSnap = await getDoc(profileRef);

    if (profileSnap.exists()) {
      return profileSnap.data().completedOnboarding || false;
    }
    return false;
  } catch (error) {
    console.error('Error checking onboarding status:', error);
    return false;
  }
};
