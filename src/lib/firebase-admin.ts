
import admin from 'firebase-admin';

// Ensure you have the necessary environment variables set.
// In a real production environment, these would be securely managed.
const serviceAccount: admin.ServiceAccount = {
  projectId: process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID || 'studio-6969855102-d1148',
  clientEmail: process.env.FIREBASE_CLIENT_EMAIL || 'firebase-adminsdk-3yqg1@studio-6969855102-d1148.iam.gserviceaccount.com',
  privateKey: (process.env.FIREBASE_PRIVATE_KEY || '').replace(/\\n/g, '\n'),
};

const hasServiceAccount = serviceAccount.projectId && serviceAccount.clientEmail && serviceAccount.privateKey;

if (!admin.apps.length && hasServiceAccount) {
  try {
    admin.initializeApp({
      credential: admin.credential.cert(serviceAccount),
    });
  } catch (error: any) {
    console.error('Firebase admin initialization error:', error.message);
  }
} else if (!admin.apps.length) {
    console.warn("Firebase Admin SDK not initialized. Missing or incomplete service account credentials in environment variables.");
}

const adminDb = admin.apps.length ? admin.firestore() : null;

export { adminDb, admin };
