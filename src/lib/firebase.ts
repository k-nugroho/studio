
'use client';

import { initializeApp, getApps, getApp } from 'firebase/app';
import { getFirestore } from 'firebase/firestore';
import { getStorage, type FirebaseStorage } from 'firebase/storage';

const firebaseConfig = {
  "projectId": "studio-6969855102-d1148",
  "appId": "1:688852921492:web:9d2addabc175f1aeaa5881",
  "apiKey": "AIzaSyCDSOyIPTeW8KOYWVqtT6kNLMVlCagPBwE",
  "authDomain": "studio-6969855102-d1148.firebaseapp.com",
  "measurementId": "",
  "messagingSenderId": "688852921492",
  "storageBucket": "studio-6969855102-d1148.appspot.com"
};


// Initialize Firebase
const app = !getApps().length ? initializeApp(firebaseConfig) : getApp();
const db = getFirestore(app);

// Conditionally initialize storage
let storage: FirebaseStorage | null = null;
if (firebaseConfig.storageBucket) {
    try {
        storage = getStorage(app);
    } catch (error) {
        console.error("Firebase Storage initialization failed:", error);
    }
} else {
    console.warn(
        "Firebase Storage not initialized. Missing 'NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET' environment variable. Image upload features will be disabled."
    );
}

export { app, db, storage };

    