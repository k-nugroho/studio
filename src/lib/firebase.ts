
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

// Initialize Firebase
let app: FirebaseApp;
let auth: Auth;
let db: Firestore;
let storage: FirebaseStorage;

if (typeof window !== 'undefined' && !getApps().length) {
    app = initializeApp(firebaseConfig);
    auth = getAuth(app);
    db = getFirestore(app);
    storage = getStorage(app);
} else if (typeof window !== 'undefined') {
    app = getApp();
    auth = getAuth(app);
    db = getFirestore(app);
    storage = getStorage(app);
}

// @ts-ignore
export { app, db, auth, storage };
