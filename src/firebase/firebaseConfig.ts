import { initializeApp, getApps } from 'firebase/app';
import { getAuth, GoogleAuthProvider } from 'firebase/auth';
import { getFirestore } from 'firebase/firestore';
import { getStorage } from 'firebase/storage';

const firebaseConfig = {
  apiKey: "AIzaSyDKpbkkAbRiwzCD7T0MTmpn9ZdSjkkMW0A",
  authDomain: "habbithero-ea611.firebaseapp.com",
  projectId: "habbithero-ea611",
  storageBucket: "habbithero-ea611.firebasestorage.app",
  messagingSenderId: "107978329119",
  appId: "1:107978329119:web:49af63f9e0a27cbd74592a",
};

const app = getApps().length === 0 ? initializeApp(firebaseConfig) : getApps()[0];

export const auth = getAuth(app);
export const db = getFirestore(app);
export const storage = getStorage(app);
export const googleProvider = new GoogleAuthProvider();

export default app;
