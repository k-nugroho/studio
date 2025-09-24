
'use client';

import { initializeApp, getApps, getApp } from 'firebase/app';
import { getFirestore } from 'firebase/firestore';
import { getStorage, type FirebaseStorage } from 'firebase/storage';

const firebaseConfig = {
  apiKey: "AIzaSyCDSOyIPTeW8KOYWVqtT6kNLMVlCagPBwE",
  authDomain: "studio-6969855102-d1148.firebaseapp.com",
  databaseURL: "https://studio-6969855102-d1148-default-rtdb.asia-southeast1.firebasedatabase.app",
  projectId: "studio-6969855102-d1148",
  storageBucket: "studio-6969855102-d1148.firebasestorage.app",
  messagingSenderId: "688852921492",
  appId: "1:688852921492:web:c3acc247a3216d12aa5881"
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

    