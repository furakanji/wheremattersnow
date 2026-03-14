import { initializeApp } from 'firebase/app';
import { getAuth } from 'firebase/auth';
import { getFirestore } from 'firebase/firestore';

const firebaseConfigString = import.meta.env.VITE_FIREBASE_CONFIG;
let firebaseConfig = null;

if (firebaseConfigString) {
  try {
    firebaseConfig = JSON.parse(firebaseConfigString);
  } catch (e) {
    console.error("VITE_FIREBASE_CONFIG is not a valid JSON string");
  }
}

// Fallback for local UI testing when env vars are not yet provided
const app = initializeApp(firebaseConfig || {
  apiKey: "demo-key",
  authDomain: "demo.firebaseapp.com",
  projectId: "demo-project",
  storageBucket: "demo.appspot.com",
  messagingSenderId: "000000000",
  appId: "1:000000000:web:000000000"
});

export const auth = getAuth(app);
export const db = getFirestore(app);
