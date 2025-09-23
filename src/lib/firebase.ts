
'use client';

import { initializeApp, getApps, getApp } from 'firebase/app';
import { getFirestore } from 'firebase/firestore';

const firebaseConfig = {
  projectId: "studio-6969855102-d1148",
  appId: "1:688852921492:web:c3acc247a3216d12aa5881",
  apiKey: "AIzaSyCDSOyIPTeW8KOYWVqtT6kNLMVlCagPBwE",
  authDomain: "studio-6969855102-d1148.firebaseapp.com",
  messagingSenderId: "688852921492",
};

// Initialize Firebase
const app = !getApps().length ? initializeApp(firebaseConfig) : getApp();
const db = getFirestore(app);

export { app, db };
