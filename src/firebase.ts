// src/firebase.ts - Consistent Firebase modular initialization
// Fix: Use standard modular imports for initializeApp and getAnalytics
import { initializeApp } from 'firebase/app';
import { getAuth } from 'firebase/auth';
import { getFirestore } from 'firebase/firestore';
import { getAnalytics } from 'firebase/analytics';

/**
 * Firebase project configuration.
 */
const firebaseConfig = {
  apiKey: "AIzaSyDdPlwwSpf1EWItnS6bpxJHwfghnhzSWkc",
  authDomain: "project-530200596506481640.firebaseapp.com",
  databaseURL: "https://project-530200596506481640-default-rtdb.firebaseio.com",
  projectId: "project-530200596506481640",
  storageBucket: "project-530200596506481640.firebasestorage.app",
  messagingSenderId: "346541772122",
  appId: "1:346541772122:web:055b7efbbc49ca8d6bb763",
  measurementId: "G-2EP6428X79",
};

// Initialize the Firebase Application with the modular SDK
const app = initializeApp(firebaseConfig);

// Export Auth and Firestore instances using modular SDK functions
export const auth = getAuth(app);
export const db = getFirestore(app);

// Initialize Analytics with a safety check for non-browser environments
if (typeof window !== 'undefined') {
  try {
    getAnalytics(app);
  } catch (e) {
    console.debug("Firebase Analytics could not be initialized in this environment.");
  }
}
