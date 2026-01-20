// Fix: Use standard modular imports for Firebase initialization
import { initializeApp } from 'firebase/app';
import { getAuth } from 'firebase/auth';
import { getFirestore } from 'firebase/firestore';
import { getStorage } from 'firebase/storage';

const firebaseConfig = {
  apiKey: "AIzaSyDdPlwwSpf1EWItnS6bpxJHwfghnhzSWkc",
  authDomain: "project-530200596506481640.firebaseapp.com",
  projectId: "project-530200596506481640",
  storageBucket: "project-530200596506481640.firebasestorage.app",
  messagingSenderId: "346541772122",
  appId: "1:346541772122:web:055b7efbbc49ca8d6bb763"
};

// Initialize Firebase with the modular SDK
const app = initializeApp(firebaseConfig);

export const auth = getAuth(app);
export const db = getFirestore(app);
export const storage = getStorage(app);
