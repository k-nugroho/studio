
import { initializeApp, getApps, getApp } from 'firebase/app';
import { getFirestore } from 'firebase/firestore';
import { getAuth } from 'firebase/auth';
import { getStorage, type FirebaseStorage } from 'firebase/storage';

const firebaseConfig = {
  apiKey: "AIzaSyCDSOyIPTeW8KOYWVqtT6kNLMVlCagPBwE",
  authDomain: "studio-6969855102-d1148.firebaseapp.com",
  projectId: "studio-6969855102-d1148",
  storageBucket: "studio-6969855102-d1148.firebasestorage.app",
  messagingSenderId: "688852921492",
  appId: "1:688852921492:web:c3acc247a3216d12aa5881"
};


// Initialize Firebase
const app = !getApps().length ? initializeApp(firebaseConfig) : getApp();
const db = getFirestore(app);
const auth = getAuth(app);
const storage: FirebaseStorage = getStorage(app);

export { app, db, auth, storage };
