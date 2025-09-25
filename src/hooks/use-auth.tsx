
'use client';

import { useState, useEffect, useContext, createContext, type ReactNode, useCallback } from 'react';
import { useRouter } from 'next/navigation';
import type { User } from '@/lib/types';
import { db, auth } from '@/lib/firebase';
import { doc, setDoc, getDoc, serverTimestamp, FieldValue } from 'firebase/firestore';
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
    recheckAuthState: () => void;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUserState] = useState<User | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const router = useRouter();

  const setUser = async (userToUpdate: User) => {
      if (!db || !userToUpdate) return;
      const userRef = doc(db, "users", userToUpdate.uid);
      
      let finalUserData: Partial<User> = { ...userToUpdate };
      if (!finalUserData.username) {
          finalUserData.username = generateUsernameFromName(finalUserData.name!);
      }
      if (typeof finalUserData.createdAt === 'string') {
        delete (finalUserData as Partial<User>).createdAt;
      }
      
      await setDoc(userRef, finalUserData, { merge: true });
  };

  const signInWithGoogle = async () => {
    const provider = new GoogleAuthProvider();
    try {
      await signInWithPopup(auth, provider);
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
      // No router.push here, let the consuming components decide
    } catch (error) {
      console.error("Error signing out:", error);
    }
  }, []);
  
  const handleAuthState = useCallback(async () => {
    setIsLoading(true);
    const firebaseUser = auth.currentUser;

    if (firebaseUser) {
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
            createdAt: serverTimestamp() as FieldValue,
        };
        await setDoc(userRef, newUser);
        setUserState(newUser);
      }
    } else {
      const demoUid = Cookies.get('currentUserUid');
      if (demoUid) {
        const demoUserRef = doc(db, 'users', demoUid);
        try {
          const docSnap = await getDoc(demoUserRef);
          if (docSnap.exists()) {
            setUserState({ uid: docSnap.id, ...docSnap.data() } as User);
          } else {
            Cookies.remove('currentUserUid');
            setUserState(null);
          }
        } catch (error) {
          console.error("Error fetching demo user:", error);
          Cookies.remove('currentUserUid');
          setUserState(null);
        }
      } else {
        setUserState(null);
      }
    }
    setIsLoading(false);
  }, []);
  
  useEffect(() => {
    handleAuthState(); // Initial check
    const unsubscribe = onAuthStateChanged(auth, (firebaseUser) => {
        // This listener only handles real auth state changes from Firebase
        handleAuthState();
    });
    
    // Also listen for storage events to sync across tabs (optional but good practice)
    const handleStorageChange = (event: StorageEvent) => {
        if (event.key === 'currentUserUid') {
            handleAuthState();
        }
    };
    window.addEventListener('storage', handleStorageChange);

    return () => {
        unsubscribe();
        window.removeEventListener('storage', handleStorageChange);
    };
  }, [handleAuthState]);


  return (
    <AuthContext.Provider value={{ user, isLoading, setUser, signInWithGoogle, signOut, recheckAuthState: handleAuthState }}>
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
