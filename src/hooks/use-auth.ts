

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
    let isMounted = true;
    const storedUid = typeof window !== 'undefined' ? localStorage.getItem('currentUserUid') : null;
    
    if (!storedUid) {
        if(isMounted) setIsLoading(false);
        return;
    }
    
    if (!db) {
        console.error("Firestore not initialized");
        if(isMounted) setIsLoading(false);
        return;
    }

    const fetchUser = async (uid: string) => {
        const docRef = doc(db, "users", uid);
        try {
            const docSnap = await getDoc(docRef);
            if (!isMounted) return;

            if (docSnap.exists()) {
                let userData = { ...docSnap.data(), uid: docSnap.id } as User;
                if (!userData.username) {
                    userData.username = generateUsernameFromName(userData.name);
                }
                setUserState(userData);
            } else {
                 if (typeof window !== 'undefined') {
                    localStorage.removeItem('currentUserUid');
                }
                setUserState(null);
            }
        } catch (error) {
            console.error("Error fetching user:", error);
            if (isMounted) {
                setUserState(null);
            }
        } finally {
            if (isMounted) {
                setIsLoading(false);
            }
        }
    };

    fetchUser(storedUid);

    return () => {
      isMounted = false;
    };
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
      
      let finalUserData = { ...userToUpdate };
      if (!finalUserData.username) {
          finalUserData.username = generateUsernameFromName(finalUserData.name);
      }
      
      await setDoc(userRef, finalUserData, { merge: true });
      setUserState(finalUserData);
  }

  return { user, isLoading, login, logout, setUser };
}
