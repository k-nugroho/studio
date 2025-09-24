
'use client';

import { useState, useEffect } from 'react';
import type { User } from '@/lib/types';
import { db } from '@/lib/firebase';
import { doc, getDoc, setDoc } from 'firebase/firestore';

const generateUsernameFromName = (name: string) => {
    return name.toLowerCase().replace(/\s+/g, '_').replace(/[^a-z0-9_]/g, '');
}

export function useAuth() {
  const [user, setUserState] = useState<User | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const fetchUser = async () => {
        try {
            // Since this runs on the client, we can't use server-side `cookies()`.
            // We need a client-side way to get the cookie.
            const cookie = document.cookie.split('; ').find(row => row.startsWith('currentUserUid='));
            const uid = cookie ? cookie.split('=')[1] : null;

            if (!uid) {
                setUserState(null);
                return;
            }

            if (!db) {
                console.error("Firestore not initialized");
                return;
            }

            const docRef = doc(db, "users", uid);
            const docSnap = await getDoc(docRef);

            if (docSnap.exists()) {
                let userData = { ...docSnap.data(), uid: docSnap.id } as User;
                if (!userData.username) {
                    userData.username = generateUsernameFromName(userData.name);
                }
                setUserState(userData);
            } else {
                setUserState(null);
            }
        } catch (error) {
            console.error("Error fetching user in useAuth:", error);
            setUserState(null);
        } finally {
            setIsLoading(false);
        }
    };
    
    fetchUser();
  }, []);
  
  const setUser = async (userToUpdate: User) => {
      if (!db || !userToUpdate) return;
      const userRef = doc(db, "users", userToUpdate.uid);
      
      let finalUserData = { ...userToUpdate };
      if (!finalUserData.username) {
          finalUserData.username = generateUsernameFromName(finalUserData.name);
      }
      
      await setDoc(userRef, finalUserData, { merge: true });
      setUserState(finalUserData);
  }

  return { user, isLoading, setUser };
}
