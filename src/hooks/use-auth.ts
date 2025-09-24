
'use client';

import { useState, useEffect, useCallback } from 'react';
import type { User, Vehicle, Maintenance, Customization, Todo, SavedRoute, Workshop, AdventurePost, FavoriteSpot } from '@/lib/types';
import { db } from '@/lib/firebase';
import { doc, onSnapshot, setDoc, getDocs, collection, writeBatch, query, where, getDoc } from 'firebase/firestore';
import { users as mockUsers, vehicles as mockVehicles, maintenanceItems as mockMaintenance, customizations as mockCustomizations, todos as mockTodos, savedRoutes as mockSavedRoutes, workshops as mockWorkshops, adventurePosts as mockAdventurePosts, favoriteSpots as mockFavoriteSpots } from '@/lib/data';

// Firestore cannot store 'undefined'. This function recursively removes any fields with 'undefined' as their value.
const removeUndefined = (obj: any): any => {
    if (obj === null || typeof obj !== 'object') {
        return obj;
    }

    if (Array.isArray(obj)) {
        return obj.map(item => removeUndefined(item));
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


async function seedCollection(batch: any, collectionName: string, data: any[], ownerId?: string) {
    if (!db) return;
    console.log(`Seeding ${collectionName}...`);

    data.forEach((item) => {
        const docId = item.id;
        if (!docId) {
            console.warn(`Skipping item in ${collectionName} due to missing id:`, item);
            return;
        }
        const docRef = doc(db, collectionName, docId);
        
        let itemData = { ...item };
        // Assign to the logged-in user if the collection is user-specific
        if (ownerId && 'ownerId' in item) { 
            itemData.ownerId = ownerId;
        }
        if (ownerId && collectionName === 'adventurePosts') {
             itemData.author.uid = ownerId;
        }


        // Clean the data before setting it in the batch
        const cleanedData = removeUndefined(itemData);
        batch.set(docRef, cleanedData);
    });
}


export function useAuth() {
  const [user, setUserState] = useState<User | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  const seedAllData = useCallback(async (seedUsersOnly: boolean = false) => {
    if (!db) {
        console.error("Firestore not available. Cannot seed data.");
        throw new Error("Firestore not available.");
    }

    const firstUser = mockUsers[0];
     if (!firstUser) {
        throw new Error("No mock user found to act as owner.");
    }
    
    console.log("Starting database seeding process...");
    const batch = writeBatch(db);

    if (seedUsersOnly) {
        console.log("Seeding users collection only...");
        await seedCollection(batch, 'users', mockUsers);
    } else {
        console.log("Seeding all other collections...");
        const userVehicles = mockVehicles.filter(v => v.ownerId === 'user-1');
        const userVehicleIds = userVehicles.map(v => v.id);

        await seedCollection(batch, 'vehicles', userVehicles, firstUser.uid);

        const userMaintenance = mockMaintenance.filter(m => userVehicleIds.includes(m.vehicleId));
        await seedCollection(batch, 'maintenanceItems', userMaintenance);

        const userTodos = mockTodos.filter(t => userVehicleIds.includes(t.vehicleId));
        await seedCollection(batch, 'todos', userTodos);
        
        const userCustomizations = mockCustomizations.map(c => ({...c, ownerId: firstUser.uid }));
        await seedCollection(batch, 'customizations', userCustomizations);
        
        const userFavoriteSpots = mockFavoriteSpots.filter(s => s.ownerId === 'user-1');
        await seedCollection(batch, 'favoriteSpots', userFavoriteSpots, firstUser.uid);

        const userSavedRoutes = mockSavedRoutes.map(r => {
            return {...r, ownerId: firstUser.uid, vehicleId: userVehicles[0]?.id || undefined };
        });
        await seedCollection(batch, 'savedRoutes', userSavedRoutes);

        const userAdventurePosts = mockAdventurePosts.map(p => ({
            ...p,
            author: p.author.uid === 'user-1' ? firstUser : p.author,
        }));
        await seedCollection(batch, 'adventurePosts', userAdventurePosts);

        // Workshops are not user-specific in this context
        await seedCollection(batch, 'workshops', mockWorkshops);
    }


    await batch.commit();
    console.log("Database seeding batch committed successfully.");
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
            // Keep UID in a separate item for easier access on app startup
            localStorage.setItem('currentUserUid', newUser.uid);
        }

    } catch(error) {
        console.error("Error saving user to Firestore:", error);
        throw error;
    }
  }, []);

  return { user, isLoading, setUser, seedAllData };
}
