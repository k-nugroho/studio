
import { cookies } from 'next/headers';
import { db } from '@/lib/firebase';
import { doc, getDoc } from 'firebase/firestore';
import type { User } from '@/lib/types';
import { getAuth } from 'firebase-admin/auth';
import { getFirebaseAdminApp } from './firebase-admin';

export async function getAuthenticatedUser(): Promise<User | null> {
    try {
        const sessionCookie = cookies().get('session')?.value;
        if (!sessionCookie) return null;

        const adminApp = getFirebaseAdminApp();
        const auth = getAuth(adminApp);
        const decodedClaims = await auth.verifySessionCookie(sessionCookie, true);
        
        const userDocRef = doc(db, "users", decodedClaims.uid);
        const userDoc = await getDoc(userDocRef);

        if (userDoc.exists()) {
            return { uid: userDoc.id, ...userDoc.data() } as User;
        }

        return null;
    } catch(e) {
        // Session cookie is invalid or expired.
        // console.error("Failed to verify session cookie:", e);
        return null;
    }
}
