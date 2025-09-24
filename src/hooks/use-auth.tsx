
'use client';

import { useState, useEffect, useContext, createContext, type ReactNode } from 'react';
import type { User as UserType } from '@/lib/types';
import { db } from '@/lib/firebase';
import { doc, setDoc } from 'firebase/firestore';

export type User = UserType;

const generateUsernameFromName = (name: string) => {
    return name.toLowerCase().replace(/\s+/g, '_').replace(/[^a-z0-9_]/g, '');
}

interface AuthContextType {
    user: User | null;
    setUser: (user: User) => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children, user: initialUser }: { children: ReactNode, user: User }) {
  const [user, setUserState] = useState<User | null>(initialUser);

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
    <AuthContext.Provider value={{ user, setUser }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  // The isLoading property is no longer needed as the user is provided by the server layout.
  // We return it as false to avoid breaking components that might still use it.
  return { ...context, isLoading: false };
}
