
'use client';

import { useState, useEffect, useContext, createContext, type ReactNode } from 'react';
import type { User as UserType } from '@/lib/types';
import { db } from '@/lib/firebase';
import { doc, setDoc, onSnapshot } from 'firebase/firestore';

export type User = UserType;

const generateUsernameFromName = (name: string) => {
    return name.toLowerCase().replace(/\s+/g, '_').replace(/[^a-z0-9_]/g, '');
}

interface AuthContextType {
    user: User | null;
    isLoading: boolean;
    setUser: (user: User) => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUserState] = useState<User | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    // Since this runs only on the client, it's safe to use cookies here.
    const getCookie = (name: string) => {
        const value = `; ${document.cookie}`;
        const parts = value.split(`; ${name}=`);
        if (parts.length === 2) return parts.pop()?.split(';').shift();
    }
    
    const uid = getCookie('currentUserUid');
    
    if (!uid) {
        setIsLoading(false);
        return;
    }

    const unsub = onSnapshot(doc(db, "users", uid), (doc) => {
        if (doc.exists()) {
            setUserState({ uid: doc.id, ...doc.data() } as User);
        } else {
            setUserState(null);
        }
        setIsLoading(false);
    });
    
    return () => unsub();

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

  return (
    <AuthContext.Provider value={{ user, isLoading, setUser }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}
