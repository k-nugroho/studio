
'use client';

import { initializeApp, getApps, getApp } from 'firebase/app';
import { getFirestore } from 'firebase/firestore';
import { getStorage, type FirebaseStorage } from 'firebase/storage';

const firebaseConfig = {
  apiKey: process.env.NEXT_PUBLIC_FIREBASE_API_KEY,
  authDomain: process.env.NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN,
  projectId: process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID,
  storageBucket: process.env.NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET,
  messagingSenderId: process.env.NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID,
  appId: process.env.NEXT_PUBLIC_FIREBASE_APP_ID,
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

    