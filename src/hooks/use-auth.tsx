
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
      // The redirect is now handled by the AppLayoutClient's effect when user becomes null
    } catch (error) {
      console.error("Error signing out:", error);
    }
  }, []);

  useEffect(() => {
    let firestoreUnsubscribe: (() => void) | undefined;

    const authUnsubscribe = onAuthStateChanged(auth, (firebaseUser) => {
      if (firestoreUnsubscribe) {
        firestoreUnsubscribe();
      }

      if (firebaseUser) {
        Cookies.remove('currentUserUid');
        const userRef = doc(db, 'users', firebaseUser.uid);
        
        firestoreUnsubscribe = onSnapshot(userRef, (docSnap) => {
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
                setUserState(newUser);
                setIsLoading(false);
            });
          }
        });
      } else {
          // No real Firebase user, check for demo user cookie
          const demoUid = Cookies.get('currentUserUid');
          if (demoUid) {
              const demoUserRef = doc(db, 'users', demoUid);
              firestoreUnsubscribe = onSnapshot(demoUserRef, (docSnap) => {
                  if (docSnap.exists()) {
                      setUserState({ uid: docSnap.id, ...docSnap.data() } as User);
                  } else {
                      // The user ID in the cookie is invalid
                      setUserState(null);
                      Cookies.remove('currentUserUid');
                  }
                  setIsLoading(false);
              });
          } else {
              // No Firebase user and no demo user
              setUserState(null);
              setIsLoading(false);
          }
      }
    });

    // This handles the case where the cookie is changed by another tab
    const handleCookieChange = () => {
        if (!auth.currentUser) { // Only re-check if there's no real user
            const demoUid = Cookies.get('currentUserUid');
            if (!demoUid && user) { // If cookie was removed, log out
                setUserState(null);
            } else if (demoUid && user?.uid !== demoUid) {
                // If cookie changed to a different user, reload their data
                const demoUserRef = doc(db, 'users', demoUid);
                getDoc(demoUserRef).then(docSnap => {
                     if (docSnap.exists()) {
                        setUserState({ uid: docSnap.id, ...docSnap.data() } as User);
                    }
                })
            }
        }
    };
    
    // Check for cookie changes periodically as there's no native event for it
    const interval = setInterval(handleCookieChange, 1000);

    return () => {
      authUnsubscribe();
      if (firestoreUnsubscribe) {
        firestoreUnsubscribe();
      }
      clearInterval(interval);
    };
  }, [user]); // Re-run effect if the user state changes to handle logout correctly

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
