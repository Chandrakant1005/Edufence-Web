import { initializeApp } from 'firebase/app';
import { getAuth } from 'firebase/auth';
import { getDatabase } from 'firebase/database';
import { getFirestore } from 'firebase/firestore';

const firebaseConfig = {
  apiKey: "ADD_YOURS",
  authDomain: "ADD_YOURS",
  projectId: "ADD_YOURS",
  storageBucket: "ADD_YOURS",
  messagingSenderId: "ADD_YOURS",
  appId: "ADD_YOURS",
  measurementId: "ADD_YOURS"
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);
export const auth = getAuth(app);
export const db = getDatabase(app);
export const firestoreDB = getFirestore(app);
export default app; 