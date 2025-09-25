
'use client';

import { useState, useEffect, useContext, createContext, type ReactNode } from 'react';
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

export function AuthProvider({ children }: { children: ReactNode, initialUser?: User | null }) {
  const [user, setUserState] = useState<User | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const router = useRouter();

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (firebaseUser) => {
      if (firebaseUser) {
        const userRef = doc(db, 'users', firebaseUser.uid);
        // Clear any mock user cookie to avoid conflicts
        Cookies.remove('currentUserUid');
        
        const unsubUserDoc = onSnapshot(userRef, async (docSnap) => {
            if (docSnap.exists()) {
                setUserState({ uid: docSnap.id, ...docSnap.data() } as User);
            } else {
                // This case happens right after a new Google Sign-In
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
        });
        return () => unsubUserDoc();
      } else {
        // Handle mock user login (from cookie)
        const mockUid = Cookies.get('currentUserUid');
        if (mockUid) {
            const userRef = doc(db, 'users', mockUid);
            const unsubMockUser = onSnapshot(userRef, (docSnap) => {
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
            // Return this specific snapshot listener's cleanup function
            return () => unsubMockUser();
        } else {
            // No real user, no mock cookie
            setUserState(null);
            setIsLoading(false);
        }
      }
    });

    return () => unsubscribe();
  }, []);

  const setUser = async (userToUpdate: User) => {
      if (!db || !userToUpdate) return;
      const userRef = doc(db, "users", userToUpdate.uid);
      
      let finalUserData = { ...userToUpdate };
      if (!finalUserData.username) {
          finalUserData.username = generateUsernameFromName(finalUserData.name);
      }
      
      await setDoc(userRef, finalUserData, { merge: true });
  }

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

  const signOut = async () => {
    try {
      await firebaseSignOut(auth);
      Cookies.remove('currentUserUid');
      setUserState(null); // Explicitly clear user state
      router.push('/login');
    } catch (error) {
      console.error("Error signing out:", error);
    }
  };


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
