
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

// This pattern ensures that Firebase is only initialized on the client-side.
const getClientApp = (): FirebaseApp => {
    if (typeof window === 'undefined') {
        // This is a server-side check. We can't and shouldn't initialize Firebase here.
        // A dummy app could be returned if needed, but for auth/db it's better to ensure client-side execution.
        // For this app, client components will handle the initialization.
        throw new Error("Firebase cannot be initialized on the server.");
    }

    if (getApps().length) {
        return getApp();
    }
    
    const app = initializeApp(firebaseConfig);
    return app;
};

const getClientAuth = (): Auth => {
    return getAuth(getClientApp());
}

const getClientFirestore = (): Firestore => {
    return getFirestore(getClientApp());
}

const getClientStorage = (): FirebaseStorage => {
    return getStorage(getClientApp());
}

// Export functions that will be called in client components.
// This lazy-initialization ensures they are only called when needed on the client.
export const app = typeof window !== 'undefined' ? getClientApp() : undefined;
export const auth = typeof window !== 'undefined' ? getClientAuth() : undefined;
export const db = typeof window !== 'undefined' ? getClientFirestore() : undefined;
export const storage = typeof window !== 'undefined' ? getClientStorage() : undefined;
