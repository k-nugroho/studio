
import { initializeApp, getApps, getApp } from 'firebase/app';
import { getFirestore } from 'firebase/firestore';
import { getAuth } from 'firebase/auth';
import { getStorage, type FirebaseStorage } from 'firebase/storage';

const firebaseConfig = {
  "projectId": "studio-6969855102-d1148",
  "appId": "1:688852921492:web:82b5ae9a619dabf2aa5881",
  "apiKey": "AIzaSyCDSOyIPTeW8KOYWVqtT6kNLMVlCagPBwE",
  "authDomain": "studio-6969855102-d1148.firebaseapp.com",
  "measurementId": "",
  "messagingSenderId": "688852921492",
  "storageBucket": "studio-6969855102-d1148.appspot.com"
};


// Initialize Firebase
const app = !getApps().length ? initializeApp(firebaseConfig) : getApp();
const db = getFirestore(app);
const auth = getAuth(app);
const storage: FirebaseStorage = getStorage(app);

export { app, db, auth, storage };
