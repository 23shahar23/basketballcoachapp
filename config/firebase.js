import { initializeApp } from 'firebase/app';
import { getAuth, initializeAuth, getReactNativePersistence } from 'firebase/auth';
import { getFirestore } from 'firebase/firestore';
import AsyncStorage from '@react-native-async-storage/async-storage';

// ה-Firebase Config שלך מאתמול
const firebaseConfig = {
  apiKey: "AIzaSyBdKgcz8geZ32vMqEILOTuqi-R1TXEqQ9Y",
  authDomain: "basketball-coach-app-6e2a2.firebaseapp.com",
  projectId: "basketball-coach-app-6e2a2",
  storageBucket: "basketball-coach-app-6e2a2.firebasestorage.app",
  messagingSenderId: "925475028263",
  appId: "1:925475028263:web:2510770d1e6898ed863d02",
  measurementId: "G-VM71QFLBBW"
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);
console.log('Firebase app initialized successfully');

// Initialize Auth with AsyncStorage persistence
let auth;
try {
  auth = initializeAuth(app, {
    persistence: getReactNativePersistence(AsyncStorage)
  });
  console.log('Firebase auth initialized successfully');
} catch (authError) {
  // If initializeAuth fails (e.g., already initialized), fall back to getAuth
  console.log('Auth already initialized, using getAuth');
  auth = getAuth(app);
}

// Initialize Firestore
const db = getFirestore(app);
console.log('Firestore initialized successfully');

export { auth, db };
export default app;