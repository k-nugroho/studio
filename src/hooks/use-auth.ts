
'use client';

import { useState, useEffect, useCallback } from 'react';
import type { User } from '@/lib/types';
import { db } from '@/lib/firebase';
import { doc, onSnapshot, setDoc } from 'firebase/firestore';

// Default user for first-time login
const defaultMockUser = {
    uid: 'user-1',
    name: 'Weekend Rider',
    photoURL: 'https://images.unsplash.com/photo-1607073806996-6583a2833865?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3NDE5ODJ8MHwxfHNlYXJjaHwyfHxwcm9maWxlJTIwcGVyc29ufGVufDB8fHx8MTc1ODU4MzI1MXww&ixlib=rb-4.1.0&q=80&w=1080',
    email: 'rider@rouerider.com',
    ridingStyle: 'Touring' as const,
    followers: ['user-2', 'user-3'],
    following: ['user-2', 'user-3'],
    createdAt: new Date().toISOString(),
};


export function useAuth() {
  const [user, setUserState] = useState<User | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const storedUid = localStorage.getItem('currentUserUid');
    const uid = storedUid || defaultMockUser.uid;

    if (!storedUid) {
        localStorage.setItem('currentUserUid', uid);
    }
    
    const unsub = onSnapshot(doc(db, "users", uid), async (docSnap) => {
        if (docSnap.exists()) {
            setUserState(docSnap.data() as User);
        } else {
            // If user doesn't exist in Firestore, create them from mock data
            await setDoc(doc(db, "users", uid), defaultMockUser);
            setUserState(defaultMockUser);
        }
        setIsLoading(false);
    }, (error) => {
        console.error("Error fetching user:", error);
        setIsLoading(false);
    });

    return () => unsub();
  }, []);

  const setUser = useCallback(async (newUser: User) => {
    if (!newUser.uid) {
        console.error("User must have a UID to be saved.");
        return;
    }
    try {
        await setDoc(doc(db, "users", newUser.uid), newUser, { merge: true });
        setUserState(newUser);
    } catch(error) {
        console.error("Error saving user to Firestore:", error);
    }
  }, []);

  return { user, isLoading, setUser };
}
