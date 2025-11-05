// test-firebase.js
const { initializeApp } = require('firebase/app');
const { getFirestore, collection, addDoc } = require('firebase/firestore');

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
const db = getFirestore(app);

// Test function
async function testFirebase() {
  try {
    console.log('🔄 מנסה להתחבר ל-Firebase...');
    
    const docRef = await addDoc(collection(db, 'test'), {
      message: 'Test from VS Code!',
      timestamp: new Date().toISOString()
    });
    
    console.log('✅ הצלחה! Firebase עובד!');
    console.log('📄 Document ID:', docRef.id);
  } catch (error) {
    console.error('❌ שגיאה:', error.message);
    console.error('פרטים:', error);
  }
}

testFirebase();