
// lib/firebase-admin.ts
import admin from 'firebase-admin';
import type { App } from 'firebase-admin/app';
import { getFirestore } from 'firebase-admin/firestore';

// IMPORTANT: This file is used by Server-Side code only.
// Do not import this file on Client-Side components.

const getFirebaseAdminApp = (): App => {
    if (admin.apps.length > 0) {
        return admin.apps[0]!;
    }

    if (process.env.FIREBASE_SERVICE_ACCOUNT_KEY) {
        // This is the primary way we initialize in a deployed environment
        const serviceAccount = JSON.parse(process.env.FIREBASE_SERVICE_ACCOUNT_KEY);
        return admin.initializeApp({
            credential: admin.credential.cert(serviceAccount)
        });
    }

    // For local development, it might fall back to GOOGLE_APPLICATION_CREDENTIALS
    // or other automatic credential discovery.
    return admin.initializeApp();
}

const adminApp = getFirebaseAdminApp();
const db = getFirestore(adminApp);

export { adminApp, db };
