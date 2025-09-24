
'use client';

import { useState, useEffect, useCallback } from 'react';
import type { User } from '@/lib/types';
import { db } from '@/lib/firebase';
import { doc, getDoc } from 'firebase/firestore';

export function useAuth() {
  const [user, setUser] = useState<User | null>(null);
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
                setUser({ ...docSnap.data(), uid: docSnap.id } as User);
            } else {
                 if (typeof window !== 'undefined') {
                    localStorage.removeItem('currentUserUid');
                }
                setUser(null);
            }
        } catch (error) {
            console.error("Error fetching user:", error);
            setUser(null);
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
    setUser(userToLogin);
  };
  
  const logout = () => {
    if (typeof window !== 'undefined') {
      localStorage.removeItem('currentUserUid');
    }
    setUser(null);
  }

  return { user, isLoading, login, logout };
}
