
import { cookies } from 'next/headers';
import { db } from '@/lib/firebase';
import { doc, getDoc } from 'firebase/firestore';
import type { User } from '@/lib/types';

export async function getAuthenticatedUser(): Promise<User | null> {
    const cookieStore = cookies();
    const uid = cookieStore.get('currentUserUid')?.value;

    if (!uid) {
        return null;
    }

    try {
        const userDocRef = doc(db, "users", uid);
        const userDoc = await getDoc(userDocRef);
        if (userDoc.exists()) {
            return { uid: userDoc.id, ...userDoc.data() } as User;
        }
        return null;
    } catch(e) {
        console.error("Failed to fetch authenticated user:", e);
        return null;
    }
}
