
'use client';

import { useState, useEffect, useContext, createContext, type ReactNode, useCallback } from 'react';
import { useRouter } from 'next/navigation';
import type { User } from '@/lib/types';
import { db, auth } from '@/lib/firebase';
import { doc, setDoc, onSnapshot, getDoc, serverTimestamp, FieldValue } from 'firebase/firestore';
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
      router.push('/login');
    } catch (error) {
      console.error("Error signing out:", error);
    }
  }, [router]);
  
  const checkDemoUser = useCallback(async () => {
    const demoUid = Cookies.get('currentUserUid');
    if (demoUid) {
      const demoUserRef = doc(db, 'users', demoUid);
      try {
        const docSnap = await getDoc(demoUserRef);
        if (docSnap.exists()) {
          setUserState({ uid: docSnap.id, ...docSnap.data() } as User);
        } else {
          // Cookie is invalid, clear it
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
    setIsLoading(false);
  }, []);

  const recheckAuthState = useCallback(() => {
    setIsLoading(true);
    const firebaseUser = auth.currentUser;
    if (!firebaseUser) {
        checkDemoUser();
    }
    // If firebaseUser exists, onAuthStateChanged will handle it.
  }, [checkDemoUser]);

  useEffect(() => {
    let isMounted = true;
    const authUnsubscribe = onAuthStateChanged(auth, (firebaseUser) => {
      if (!isMounted) return;

      if (firebaseUser) {
        Cookies.remove('currentUserUid');
        const userRef = doc(db, 'users', firebaseUser.uid);
        
        onSnapshot(userRef, (docSnap) => {
          if (!isMounted) return;
          if (docSnap.exists()) {
            setUserState({ uid: docSnap.id, ...docSnap.data() } as User);
            setIsLoading(false);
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
            setDoc(userRef, newUser).then(() => {
                if(isMounted) {
                    setUserState(newUser);
                    setIsLoading(false);
                }
            });
          }
        });
      } else {
        checkDemoUser();
      }
    });

    return () => {
        isMounted = false;
        authUnsubscribe();
    };
  }, [checkDemoUser]);

  return (
    <AuthContext.Provider value={{ user, isLoading, setUser, signInWithGoogle, signOut, recheckAuthState }}>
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
