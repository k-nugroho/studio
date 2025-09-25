
'use client';

import { initializeApp, getApps, getApp, type FirebaseApp } from 'firebase/app';
import { getFirestore, type Firestore } from 'firebase/firestore';
import { getAuth, type Auth } from 'firebase/auth';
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


let app: FirebaseApp;
if (!getApps().length) {
  app = initializeApp(firebaseConfig);
} else {
  app = getApp();
}

const auth = getAuth(app);
const db = getFirestore(app);
const storage = getStorage(app);

export { app, auth, db, storage };
