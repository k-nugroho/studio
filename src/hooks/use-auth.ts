
'use client';

import { useState, useEffect, useCallback } from 'react';
import type { User, Vehicle, Maintenance, Customization, Todo, SavedRoute, Workshop, AdventurePost, FavoriteSpot } from '@/lib/types';
import { db } from '@/lib/firebase';
import { doc, onSnapshot, setDoc, getDocs, collection, writeBatch, query, where } from 'firebase/firestore';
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
    if (!user) {
        console.warn("Cannot seed data, no user is logged in.");
        return;
    }

    console.log("Starting database seeding process for user:", user.uid);
    // Filter data that needs to be user-specific
    const userVehicles = mockVehicles.filter(v => v.ownerId === user.uid);
    const userVehicleIds = userVehicles.map(v => v.id);

    const userMaintenance = mockMaintenance.filter(m => userVehicleIds.includes(m.vehicleId));
    const userTodos = mockTodos.filter(t => userVehicleIds.includes(t.vehicleId));
    const userCustomizations = mockCustomizations.map(c => ({...c, ownerId: user.uid })); // Assign ownerId
    const userFavoriteSpots = mockFavoriteSpots.filter(s => s.ownerId === user.uid);
    const userSavedRoutes = mockSavedRoutes.map(r => {
        // Ensure the route is assigned to a vehicle this user owns
        if (r.vehicleId && userVehicleIds.includes(r.vehicleId)) {
            return {...r, ownerId: user.uid};
        }
        // If not, assign it to the first vehicle of the user, or leave it unassigned
        return {...r, ownerId: user.uid, vehicleId: userVehicles[0]?.id || undefined };
    });

    // Adventure posts are tied to users
    const userAdventurePosts = mockAdventurePosts.filter(p => p.author.uid === user.uid);

    await Promise.all([
        seedCollection('vehicles', userVehicles),
        seedCollection('maintenanceItems', userMaintenance),
        seedCollection('todos', userTodos),
        seedCollection('customizations', userCustomizations),
        seedCollection('favoriteSpots', userFavoriteSpots),
        seedCollection('savedRoutes', userSavedRoutes),
        seedCollection('adventurePosts', userAdventurePosts),
        // Users and Workshops are not user-specific in this context, seed all
        seedCollection('users', mockUsers),
        seedCollection('workshops', mockWorkshops),
    ]);
    console.log("Database seeding process complete.");
  }, [user]);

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
