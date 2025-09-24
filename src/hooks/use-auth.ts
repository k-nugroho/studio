

'use client';

import { useState, useEffect, useCallback } from 'react';
import type { User, Vehicle, Maintenance, Customization, Todo, SavedRoute, Workshop, AdventurePost, FavoriteSpot } from '@/lib/types';
import { db } from '@/lib/firebase';
import { doc, onSnapshot, setDoc, getDocs, collection, writeBatch, query, where, getDoc } from 'firebase/firestore';
import { users as mockUsers, vehicles as mockVehicles, maintenanceItems as mockMaintenance, customizations as mockCustomizations, todos as mockTodos, savedRoutes as mockSavedRoutes, workshops as mockWorkshops, adventurePosts as mockAdventurePosts, favoriteSpots as mockFavoriteSpots } from '@/lib/data';

const removeUndefined = (obj: any): any => {
    if (obj === null || typeof obj !== 'object') {
        return obj;
    }
    if (Array.isArray(obj)) {
        return obj.map(item => removeUndefined(item)).filter(item => item !== undefined);
    }
    const newObj: { [key: string]: any } = {};
    for (const key in obj) {
        if (Object.prototype.hasOwnProperty.call(obj, key)) {
            const value = obj[key];
            if (value !== undefined) {
                newObj[key] = removeUndefined(value);
            }
        }
    }
    return newObj;
};


async function seedCollection(batch: any, collectionName: string, data: any[]) {
    if (!db) return;
    console.log(`Seeding ${collectionName}...`);

    data.forEach((item) => {
        const docId = item.id;
        if (!docId) {
            console.warn(`Skipping item in ${collectionName} due to missing id:`, item);
            return;
        }
        const docRef = doc(db, collectionName, docId);
        
        const cleanedData = removeUndefined(item);
        batch.set(docRef, cleanedData);
    });
}


export function useAuth() {
  const [user, setUserState] = useState<User | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  const seedAllData = useCallback(async () => {
    if (!db) {
        console.error("Firestore not available. Cannot seed data.");
        throw new Error("Firestore not available.");
    }
    
    console.log("Starting database seeding process for all collections...");
    const batch = writeBatch(db);

    await seedCollection(batch, 'users', mockUsers);
    await seedCollection(batch, 'vehicles', mockVehicles);
    await seedCollection(batch, 'maintenanceItems', mockMaintenance);
    await seedCollection(batch, 'todos', mockTodos);
    await seedCollection(batch, 'customizations', mockCustomizations);
    await seedCollection(batch, 'favoriteSpots', mockFavoriteSpots);
    await seedCollection(batch, 'savedRoutes', mockSavedRoutes);
    await seedCollection(batch, 'adventurePosts', mockAdventurePosts);
    await seedCollection(batch, 'workshops', mockWorkshops);

    await batch.commit();
    console.log("Database seeding batch committed successfully.");
  }, []);

  const seedAndLogin = useCallback(async () => {
    await seedAllData();
    const firstUser = mockUsers[0];
    if (firstUser) {
        await setDoc(doc(db, "users", firstUser.uid), firstUser);
        localStorage.setItem('currentUserUid', firstUser.uid);
        setUserState(firstUser);
    } else {
        throw new Error("No default user found in mock data to log in.");
    }
  }, [seedAllData]);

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
            const userData = { ...docSnap.data(), uid: docSnap.id } as User;
            setUserState(userData);
        } else {
            console.warn(`User with UID ${storedUid} not found in Firestore.`);
            if (typeof window !== 'undefined') {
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
        const cleanedUser = removeUndefined(newUser);
        await setDoc(doc(db, "users", newUser.uid), cleanedUser, { merge: true });
        setUserState(newUser);
         if (typeof window !== 'undefined') {
            localStorage.setItem('currentUserUid', newUser.uid);
        }

    } catch(error) {
        console.error("Error saving user to Firestore:", error);
        throw error;
    }
  }, []);

  return { user, isLoading, setUser, seedAndLogin };
}
