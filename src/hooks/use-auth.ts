
'use client';

import { useState, useEffect } from 'react';
import type { User } from '@/lib/types';
import { db } from '@/lib/firebase';
import { doc, getDoc, setDoc } from 'firebase/firestore';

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

    const fetchUser = async (uid: string) => {
        const docRef = doc(db, "users", uid);
        try {
            const docSnap = await getDoc(docRef);
            if (docSnap.exists()) {
                setUserState({ ...docSnap.data(), uid: docSnap.id } as User);
            } else {
                 if (typeof window !== 'undefined') {
                    localStorage.removeItem('currentUserUid');
                }
                setUserState(null);
            }
        } catch (error) {
            console.error("Error fetching user:", error);
            setUserState(null);
        } finally {
            setIsLoading(false);
        }
    };

    fetchUser(storedUid);

  }, []);

  const login = (userToLogin: User) => {
    if (typeof window !== 'undefined') {
      localStorage.setItem('currentUserUid', userToLogin.uid);
    }
    setUserState(userToLogin);
  };
  
  const logout = () => {
    if (typeof window !== 'undefined') {
      localStorage.removeItem('currentUserUid');
    }
    setUserState(null);
  }
  
  const setUser = async (userToUpdate: User) => {
      if (!db || !userToUpdate) return;
      const userRef = doc(db, "users", userToUpdate.uid);
      await setDoc(userRef, userToUpdate, { merge: true });
      setUserState(userToUpdate);
  }

  return { user, isLoading, login, logout, setUser };
}
