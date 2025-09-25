
'use client';

import { useState, useEffect, useContext, createContext, type ReactNode, useCallback } from 'react';
import { useRouter } from 'next/navigation';
import type { User } from '@/lib/types';
import { db, auth } from '@/lib/firebase';
import { doc, setDoc, onSnapshot, getDoc, serverTimestamp } from 'firebase/firestore';
import { 
    onAuthStateChanged, 
    type User as FirebaseUser,
    GoogleAuthProvider,
    signInWithPopup,
    signOut as firebaseSignOut,
} from 'firebase/auth';
import Cookies from 'js-cookie';

const generateUsernameFromName = (name: string) => {
    return name.toLowerCase().replace(/\s+/g, '_').replace(/[^a-z0-9_]/g, '') + `_${Date.now().toString().slice(-4)}`;
}

interface AuthContextType {
    user: User | null;
    isLoading: boolean;
    setUser: (user: User) => Promise<void>;
    signInWithGoogle: () => Promise<void>;
    signOut: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUserState] = useState<User | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const router = useRouter();

  const setUser = async (userToUpdate: User) => {
      if (!db || !userToUpdate) return;
      const userRef = doc(db, "users", userToUpdate.uid);
      
      let finalUserData = { ...userToUpdate };
      if (!finalUserData.username) {
          finalUserData.username = generateUsernameFromName(finalUserData.name);
      }
      
      await setDoc(userRef, finalUserData, { merge: true });
  };

  const signInWithGoogle = async () => {
    const provider = new GoogleAuthProvider();
    try {
      await signInWithPopup(auth, provider);
      // onAuthStateChanged will handle the user state update and redirect
    } catch (error) {
      console.error("Error during Google sign-in:", error);
      throw error;
    }
  };

  const signOut = useCallback(async () => {
    try {
      await firebaseSignOut(auth);
      Cookies.remove('currentUserUid');
      setUserState(null);
      router.push('/login');
    } catch (error) {
      console.error("Error signing out:", error);
    }
  }, [router]);

  useEffect(() => {
    let unsubDemoUser: (() => void) | null = null;
    
    const unsubAuth = onAuthStateChanged(auth, async (firebaseUser) => {
      // If a real Firebase user is found, they take precedence.
      if (firebaseUser) {
        // Stop listening for demo user changes if we have a real user
        if (unsubDemoUser) unsubDemoUser();
        Cookies.remove('currentUserUid');

        const userRef = doc(db, 'users', firebaseUser.uid);
        const docSnap = await getDoc(userRef);

        if (docSnap.exists()) {
          setUserState({ uid: docSnap.id, ...docSnap.data() } as User);
        } else {
          const newUser: User = {
            uid: firebaseUser.uid,
            name: firebaseUser.displayName || 'New Rider',
            username: generateUsernameFromName(firebaseUser.displayName || 'New Rider'),
            email: firebaseUser.email || '',
            photoURL: firebaseUser.photoURL || `https://picsum.photos/seed/${firebaseUser.uid}/300/300`,
            ridingStyle: 'Touring',
            followers: [],
            following: [],
            createdAt: serverTimestamp() as unknown as string,
          };
          await setDoc(userRef, newUser);
          setUserState(newUser);
        }
        setIsLoading(false);
      } else {
        // No real Firebase user, so check for a demo user cookie.
        const mockUid = Cookies.get('currentUserUid');
        if (mockUid) {
          const userRef = doc(db, 'users', mockUid);
          unsubDemoUser = onSnapshot(userRef, (docSnap) => {
            if (docSnap.exists()) {
              setUserState({ uid: docSnap.id, ...docSnap.data() } as User);
            } else {
              // Cookie exists but user doesn't, so clear cookie and state
              Cookies.remove('currentUserUid');
              setUserState(null);
            }
            setIsLoading(false);
          }, (error) => {
            console.error("Error fetching demo user:", error);
            Cookies.remove('currentUserUid');
            setUserState(null);
            setIsLoading(false);
          });
        } else {
          // No real user and no demo user.
          setUserState(null);
          setIsLoading(false);
        }
      }
    });

    return () => {
      unsubAuth();
      if (unsubDemoUser) {
        unsubDemoUser();
      }
    };
  }, []);

  return (
    <AuthContext.Provider value={{ user, isLoading, setUser, signInWithGoogle, signOut }}>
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
