import { initializeApp } from 'firebase/app';
import { getAuth } from 'firebase/auth';
import { getFirestore } from 'firebase/firestore';

const firebaseConfig = {
  apiKey: "AIzaSyAy2ZBjxlAwebLXdaGP7L5Cd7mGfC7MHTg",
  authDomain: "wheremattersnow.firebaseapp.com",
  projectId: "wheremattersnow",
  storageBucket: "wheremattersnow.firebasestorage.app",
  messagingSenderId: "873885614375",
  appId: "1:873885614375:web:726e84b83b64c882faa902",
  measurementId: "G-6GRB5DGHWD"
};

export const app = initializeApp(firebaseConfig);
export const auth = getAuth(app);
export const db = getFirestore(app);
