
'use client';

import { useState, useEffect, useCallback } from 'react';
import type { User } from '@/lib/types';
import { db } from '@/lib/firebase';
import { doc, onSnapshot, setDoc } from 'firebase/firestore';

export function useAuth() {
  const [user, setUserState] = useState<User | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const storedUid = typeof window !== 'undefined' ? localStorage.getItem('currentUserUid') : null;
    if (!storedUid) {
        setIsLoading(false);
        return;
    }
    if (!db) {
        console.error("Firestore not initialized");
        setIsLoading(false);
        return;
    }
    
    const unsub = onSnapshot(doc(db, "users", storedUid), (docSnap) => {
        if (docSnap.exists()) {
            const userData = { ...docSnap.data(), uid: docSnap.id } as User;
            setUserState(userData);
        } else {
            console.warn(`User with UID ${storedUid} not found in Firestore.`);
            if (typeof window !== 'undefined') {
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
    if (!db) {
        console.error("Firestore not initialized");
        return;
    }
    if (!newUser) {
       if (typeof window !== 'undefined') {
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
        await setDoc(doc(db, "users", newUser.uid), newUser, { merge: true });
        setUserState(newUser);
         if (typeof window !== 'undefined') {
            localStorage.setItem('currentUserUid', newUser.uid);
        }

    } catch(error) {
        console.error("Error saving user to Firestore:", error);
        throw error;
    }
  }, []);

  return { user, isLoading, setUser };
}
