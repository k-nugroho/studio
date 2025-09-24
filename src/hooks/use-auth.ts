
'use client';

import { useState, useEffect, useCallback } from 'react';
import type { User, Vehicle, Maintenance, Customization, Todo, SavedRoute, Workshop, AdventurePost, FavoriteSpot } from '@/lib/types';
import { db } from '@/lib/firebase';
import { doc, onSnapshot, setDoc, getDocs, collection, writeBatch } from 'firebase/firestore';
import { users as mockUsers, vehicles as mockVehicles, maintenanceItems as mockMaintenance, customizations as mockCustomizations, todos as mockTodos, savedRoutes as mockSavedRoutes, workshops as mockWorkshops, adventurePosts as mockAdventurePosts, favoriteSpots as mockFavoriteSpots } from '@/lib/data';


async function seedCollection(collectionName: string, data: any[]) {
    if (!db) return;
    const collectionRef = collection(db, collectionName);
    const snapshot = await getDocs(collectionRef);
    if (snapshot.empty) {
        console.log(`Seeding ${collectionName}...`);
        const batch = writeBatch(db);
        data.forEach((item) => {
            // Use the provided 'id' field for the document ID if it exists, otherwise generate one.
            const docRef = item.id ? doc(collectionRef, item.id) : doc(collectionRef);
            batch.set(docRef, item);
        });
        await batch.commit();
        console.log(`${collectionName} seeded.`);
    } else {
        console.log(`${collectionName} already has data, skipping seed.`);
    }
}


export function useAuth() {
  const [user, setUserState] = useState<User | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  const seedAllData = useCallback(async () => {
    // This is a comprehensive list of all data to be seeded.
    console.log("Starting database seeding process...");
    await Promise.all([
        seedCollection('users', mockUsers as User[]),
        seedCollection('vehicles', mockVehicles as Vehicle[]),
        seedCollection('maintenanceItems', mockMaintenance as Maintenance[]),
        seedCollection('customizations', mockCustomizations as Customization[]),
        seedCollection('todos', mockTodos as Todo[]),
        seedCollection('savedRoutes', mockSavedRoutes as SavedRoute[]),
        seedCollection('workshops', mockWorkshops as Workshop[]),
        seedCollection('adventurePosts', mockAdventurePosts as AdventurePost[]),
        seedCollection('favoriteSpots', mockFavoriteSpots as FavoriteSpot[]),
    ]);
    console.log("Database seeding process complete.");
  }, []);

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

    } catch(error) {
        console.error("Error saving user to Firestore:", error);
        throw error;
    }
  }, []);

  return { user, isLoading, setUser, seedAllData };
}
