
'use client';

import { useState, useEffect, useCallback } from 'react';
import type { User } from '@/lib/types';
import { db } from '@/lib/firebase';
import { doc, onSnapshot, setDoc } from 'firebase/firestore';
import { users as mockUsers } from '@/lib/data';

// Find the default user from the mock data
const defaultMockUser = mockUsers.find(u => u.uid === 'user-1')!;


export function useAuth() {
  const [user, setUserState] = useState<User | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    // Correctly get the stored UID, or use the default.
    const storedUid = typeof window !== 'undefined' ? localStorage.getItem('currentUserUid') : null;
    if (!storedUid) {
        // If no user is logged in, we shouldn't try to fetch anything.
        setIsLoading(false);
        return;
    }
    
    const unsub = onSnapshot(doc(db, "users", storedUid), (docSnap) => {
        if (docSnap.exists()) {
            const userData = docSnap.data() as User;
            setUserState(userData);
            // Also update localStorage whenever user data changes
            if (typeof window !== 'undefined') {
                 localStorage.setItem('currentUser', JSON.stringify(userData));
            }
        } else {
            // This case might happen if a user is deleted from the DB but still in localStorage
            console.warn(`User with UID ${storedUid} not found in Firestore.`);
            if (typeof window !== 'undefined') {
                localStorage.removeItem('currentUser');
                localStorage.removeItem('currentUserUid');
            }
            setUserState(null);
        }
        setIsLoading(false);
    }, (error) => {
        console.error("Error fetching user:", error);
        setIsLoading(false);
    });

    return () => unsub();
  }, []);

  const setUser = useCallback(async (newUser: User | null) => {
    if (!newUser) {
       if (typeof window !== 'undefined') {
            localStorage.removeItem('currentUser');
            localStorage.removeItem('currentUserUid');
        }
        setUserState(null);
        return;
    }

    if (!newUser.uid) {
        console.error("User must have a UID to be saved.");
        return;
    }
    try {
        // This is the critical fix: Write the updated user object back to Firestore.
        await setDoc(doc(db, "users", newUser.uid), newUser, { merge: true });
        
        // This keeps the local state and localStorage in sync.
        setUserState(newUser);
         if (typeof window !== 'undefined') {
            localStorage.setItem('currentUser', JSON.stringify(newUser));
            localStorage.setItem('currentUserUid', newUser.uid);
        }
    } catch(error) {
        console.error("Error saving user to Firestore:", error);
        // Optionally re-throw or handle the error in the UI
        throw error;
    }
  }, []);

  return { user, isLoading, setUser };
}
