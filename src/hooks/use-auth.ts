
'use client';

import { useState, useEffect, useCallback } from 'react';
import type { User, Vehicle, Maintenance, Customization, Todo, SavedRoute, Workshop, AdventurePost, FavoriteSpot } from '@/lib/types';
import { db } from '@/lib/firebase';
import { doc, onSnapshot, setDoc, getDocs, collection, writeBatch } from 'firebase/firestore';
import { users as mockUsers, vehicles, maintenanceItems, customizations, todos, savedRoutes, workshops, adventurePosts, favoriteSpots } from '@/lib/data';


async function seedCollection(collectionName: string, data: any[]) {
    if (!db) return;
    const collectionRef = collection(db, collectionName);
    const snapshot = await getDocs(collectionRef);
    if (snapshot.empty) {
        console.log(`Seeding ${collectionName}...`);
        const batch = writeBatch(db);
        data.forEach((item) => {
            const docRef = doc(collectionRef, item.id);
            batch.set(docRef, item);
        });
        await batch.commit();
        console.log(`${collectionName} seeded.`);
    }
}


export function useAuth() {
  const [user, setUserState] = useState<User | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const storedUid = typeof window !== 'undefined' ? localStorage.getItem('currentUserUid') : null;
    if (!storedUid) {
        setIsLoading(false);
        return;
    }
    if (!db) {
        console.error("Firestore not initialized");
        setIsLoading(false);
        return;
    }
    
    const unsub = onSnapshot(doc(db, "users", storedUid), (docSnap) => {
        if (docSnap.exists()) {
            const userData = docSnap.data() as User;
            setUserState(userData);
            if (typeof window !== 'undefined') {
                 localStorage.setItem('currentUser', JSON.stringify(userData));
            }
        } else {
            console.warn(`User with UID ${storedUid} not found in Firestore.`);
            if (typeof window !== 'undefined') {
                localStorage.removeItem('currentUser');
                localStorage.removeItem('currentUserUid');
            }
            setUserState(null);
        }
        setIsLoading(false);
    }, (error) => {
        console.error("Error fetching user:", error);
        setIsLoading(false);
    });

    return () => unsub();
  }, []);

  const setUser = useCallback(async (newUser: User | null) => {
    if (!db) {
        console.error("Firestore not initialized");
        return;
    }
    if (!newUser) {
       if (typeof window !== 'undefined') {
            localStorage.removeItem('currentUser');
            localStorage.removeItem('currentUserUid');
        }
        setUserState(null);
        return;
    }

    if (!newUser.uid) {
        console.error("User must have a UID to be saved.");
        return;
    }
    try {
        await setDoc(doc(db, "users", newUser.uid), newUser, { merge: true });
        setUserState(newUser);
         if (typeof window !== 'undefined') {
            localStorage.setItem('currentUser', JSON.stringify(newUser));
            localStorage.setItem('currentUserUid', newUser.uid);
        }
        
        // Seed all other data on first login for this user if needed
        await Promise.all([
            seedCollection('vehicles', vehicles as Vehicle[]),
            seedCollection('maintenanceItems', maintenanceItems as Maintenance[]),
            seedCollection('customizations', customizations as Customization[]),
            seedCollection('todos', todos as Todo[]),
            seedCollection('savedRoutes', savedRoutes as SavedRoute[]),
            seedCollection('workshops', workshops as Workshop[]),
            seedCollection('adventurePosts', adventurePosts as AdventurePost[]),
            seedCollection('favoriteSpots', favoriteSpots as FavoriteSpot[]),
        ]);


    } catch(error) {
        console.error("Error saving user to Firestore:", error);
        throw error;
    }
  }, []);

  return { user, isLoading, setUser };
}
