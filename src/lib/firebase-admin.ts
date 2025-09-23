
import admin from 'firebase-admin';

// Ensure you have the necessary environment variables set.
const serviceAccount: admin.ServiceAccount = {
  projectId: process.env.FIREBASE_PROJECT_ID,
  clientEmail: process.env.FIREBASE_CLIENT_EMAIL,
  privateKey: process.env.FIREBASE_PRIVATE_KEY?.replace(/\\n/g, '\n'),
};

if (!admin.apps.length) {
  try {
    // Only initialize if all required variables are present
    if (serviceAccount.projectId && serviceAccount.clientEmail && serviceAccount.privateKey) {
        admin.initializeApp({
            credential: admin.credential.cert(serviceAccount),
        });
    } else {
        console.warn("Firebase Admin SDK not initialized. Missing environment variables.");
    }
  } catch (error: any) {
    console.error('Firebase admin initialization error:', error.message);
  }
}

// Check if the app was initialized before trying to get firestore
const adminDb = admin.apps.length ? admin.firestore() : null;

export { adminDb };
