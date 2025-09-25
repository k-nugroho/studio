
'use client';

import { useState, useEffect, useContext, createContext, type ReactNode } from 'react';
import type { User as UserType } from '@/lib/types';
import { db } from '@/lib/firebase';
import { doc, setDoc, onSnapshot, getDoc } from 'firebase/firestore';
import { getAuth, onAuthStateChanged, type User as FirebaseUser } from 'firebase/auth';
import Cookies from 'js-cookie';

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

export function AuthProvider({ children, initialUser }: { children: ReactNode, initialUser?: User | null }) {
  const [user, setUserState] = useState<User | null>(initialUser || null);
  const [isLoading, setIsLoading] = useState(!initialUser);

  useEffect(() => {
    // If we have an initial user, we don't need to fetch from cookies again.
    if (initialUser) {
        setUserState(initialUser);
        setIsLoading(false);
        return;
    }

    const uid = Cookies.get('currentUserUid');
    if (uid) {
        const docRef = doc(db, "users", uid);
        const unsubscribe = onSnapshot(docRef, (docSnap) => {
            if (docSnap.exists()) {
                setUserState({ uid: docSnap.id, ...docSnap.data() } as User);
            } else {
                // User ID from cookie doesn't exist in DB, so clear it.
                setUserState(null);
                Cookies.remove('currentUserUid');
            }
            setIsLoading(false);
        }, (error) => {
            console.error("Auth listener error:", error);
            setIsLoading(false);
        });
        return () => unsubscribe();
    } else {
        setIsLoading(false);
    }
  }, [initialUser]);


  useEffect(() => {
    if (user) {
        const docRef = doc(db, "users", user.uid);
        const unsubscribe = onSnapshot(docRef, (docSnap) => {
            if (docSnap.exists()) {
                setUserState({ uid: docSnap.id, ...docSnap.data() } as User);
            }
        });
        return () => unsubscribe();
    }
  }, [user?.uid]);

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
