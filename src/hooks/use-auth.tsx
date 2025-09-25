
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

  useEffect(() => {
    let unsubscribeDemoUser: (() => void) | undefined;

    const unsubscribeAuth = onAuthStateChanged(auth, (firebaseUser: FirebaseUser | null) => {
        // If a real Firebase user logs in, they are the source of truth.
        // Clear any demo user listeners.
        if (unsubscribeDemoUser) {
            unsubscribeDemoUser();
            unsubscribeDemoUser = undefined;
        }

        if (firebaseUser) {
            Cookies.remove('currentUserUid');
            const userRef = doc(db, 'users', firebaseUser.uid);
            
            // Listen for changes to the real user's document
            const unsubscribeRealUser = onSnapshot(userRef, (docSnap) => {
                if (docSnap.exists()) {
                    setUserState({ uid: docSnap.id, ...docSnap.data() } as User);
                    setIsLoading(false);
                } else {
                    // This is a new user, create their document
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
                        setUserState(newUser);
                        setIsLoading(false);
                    });
                }
            });
            return unsubscribeRealUser;
        } else {
            // No real Firebase user. Check for a demo user cookie.
            const demoUid = Cookies.get('currentUserUid');
            if (demoUid) {
                const demoUserRef = doc(db, 'users', demoUid);
                unsubscribeDemoUser = onSnapshot(demoUserRef, (docSnap) => {
                    if (docSnap.exists()) {
                        setUserState({ uid: docSnap.id, ...docSnap.data() } as User);
                    } else {
                        // The demo user doesn't exist, so clear the cookie and state
                        Cookies.remove('currentUserUid');
                        setUserState(null);
                    }
                    setIsLoading(false);
                });
            } else {
                // No real user and no demo user.
                setUserState(null);
                setIsLoading(false);
            }
        }
    });

    // Cleanup function
    return () => {
        unsubscribeAuth();
        if (unsubscribeDemoUser) {
            unsubscribeDemoUser();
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
