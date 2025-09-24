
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

export function AuthProvider({ children, initialUser }: { children: ReactNode, initialUser: User | null }) {
  const [user, setUserState] = useState<User | null>(initialUser);
  const [isLoading, setIsLoading] = useState(initialUser === null);

  useEffect(() => {
    if (!initialUser?.uid) {
        setIsLoading(false);
        return;
    }
    
    // Set up a real-time listener if there's an initial user
    const unsub = onSnapshot(doc(db, "users", initialUser.uid), (doc) => {
        if (doc.exists()) {
            setUserState({ uid: doc.id, ...doc.data() } as User);
        } else {
            setUserState(null);
        }
        setIsLoading(false);
    });
    
    return () => unsub();

  }, [initialUser?.uid]);

  const setUser = async (userToUpdate: User) => {
      if (!db || !userToUpdate) return;
      const userRef = doc(db, "users", userToUpdate.uid);
      
      let finalUserData = { ...userToUpdate };
      if (!finalUserData.username) {
          finalUserData.username = generateUsernameFromName(finalUserData.name);
      }
      
      await setDoc(userRef, finalUserData, { merge: true });
      // The onSnapshot listener will automatically update the state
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
