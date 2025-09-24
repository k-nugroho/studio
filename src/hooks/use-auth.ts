
'use client';

import { useState, useEffect, useCallback } from 'react';
import type { User, Vehicle, Maintenance, Customization, Todo, SavedRoute, Workshop, AdventurePost, FavoriteSpot } from '@/lib/types';
import { db } from '@/lib/firebase';
import { doc, onSnapshot, setDoc, getDocs, collection, writeBatch, query, where } from 'firebase/firestore';
import { users as mockUsers, vehicles as mockVehicles, maintenanceItems as mockMaintenance, customizations as mockCustomizations, todos as mockTodos, savedRoutes as mockSavedRoutes, workshops as mockWorkshops, adventurePosts as mockAdventurePosts, favoriteSpots as mockFavoriteSpots } from '@/lib/data';

// Firestore cannot store 'undefined'. This function recursively removes any fields with 'undefined' as their value.
const removeUndefined = (obj: any) => {
    if (typeof obj !== 'object' || obj === null) {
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
        if (ownerId && item.ownerId) { // Assign to the logged-in user if applicable
            itemData.ownerId = ownerId;
        }

        // Clean the data before setting it in the batch
        const cleanedData = removeUndefined(itemData);
        batch.set(docRef, cleanedData);
    });
}


export function useAuth() {
  const [user, setUserState] = useState<User | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  const seedAllData = useCallback(async (userToSeedFor: User) => {
    if (!db) {
        console.error("Firestore not available. Cannot seed data.");
        return;
    }
    console.log("Starting database seeding process for user:", userToSeedFor.uid);
    const batch = writeBatch(db);

    // Seed all users
    await seedCollection(batch, 'users', mockUsers);

    // Seed data, ensuring ownership is correctly assigned to the first user.
    const userVehicles = mockVehicles.filter(v => v.ownerId === userToSeedFor.uid);
    const userVehicleIds = userVehicles.map(v => v.id);

    await seedCollection(batch, 'vehicles', userVehicles, userToSeedFor.uid);

    const userMaintenance = mockMaintenance.filter(m => userVehicleIds.includes(m.vehicleId));
    await seedCollection(batch, 'maintenanceItems', userMaintenance);

    const userTodos = mockTodos.filter(t => userVehicleIds.includes(t.vehicleId));
    await seedCollection(batch, 'todos', userTodos);
    
    // Assign all customizations to the current user for demo purposes
    const userCustomizations = mockCustomizations.map(c => ({...c, ownerId: userToSeedFor.uid }));
    await seedCollection(batch, 'customizations', userCustomizations);
    
    const userFavoriteSpots = mockFavoriteSpots.filter(s => s.ownerId === userToSeedFor.uid);
    await seedCollection(batch, 'favoriteSpots', userFavoriteSpots, userToSeedFor.uid);

    const userSavedRoutes = mockSavedRoutes.map(r => {
        return {...r, ownerId: userToSeedFor.uid, vehicleId: userVehicles[0]?.id || undefined };
    });
    await seedCollection(batch, 'savedRoutes', userSavedRoutes);

    const userAdventurePosts = mockAdventurePosts.filter(p => p.author.uid === userToSeedFor.uid);
    await seedCollection(batch, 'adventurePosts', userAdventurePosts);

    // Workshops are not user-specific in this context
    await seedCollection(batch, 'workshops', mockWorkshops);

    await batch.commit();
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
        await setDoc(doc(db, "users", newUser.uid), newUser, { merge: true });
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
