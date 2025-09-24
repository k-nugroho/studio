
'use server';

import {
  generateRouteSuggestion,
  type GenerateRouteSuggestionInput,
  type GenerateRouteSuggestionOutput,
} from '@/ai/flows/ai-route-suggestion';
import { db } from '@/lib/firebase';
import { 
    users as mockUsers, 
    vehicles as mockVehicles, 
    maintenanceItems as mockMaintenance, 
    customizations as mockCustomizations, 
    todos as mockTodos, 
    savedRoutes as mockSavedRoutes, 
    workshops as mockWorkshops, 
    adventurePosts as mockAdventurePosts, 
    favoriteSpots as mockFavoriteSpots 
} from '@/lib/data';
import { doc, writeBatch } from "firebase/firestore";

// This is a server-only file.

export async function getAiRouteSuggestion(
  input: GenerateRouteSuggestionInput
): Promise<GenerateRouteSuggestionOutput> {
  // In a real app, you might add user authentication checks here.
  console.log("Generating AI route suggestion with input:", input);
  const result = await generateRouteSuggestion(input);
  console.log("AI route suggestion result:", result);
  return result;
}


const cleanData = (obj: any): any => {
    if (obj === null || typeof obj !== 'object') {
        return obj;
    }
    if (Array.isArray(obj)) {
        return obj.map(item => cleanData(item)).filter(item => item !== undefined);
    }
    const newObj: { [key: string]: any } = {};
    for (const key in obj) {
        if (Object.prototype.hasOwnProperty.call(obj, key)) {
            const value = obj[key];
            if (value !== undefined) {
                newObj[key] = cleanData(value);
            }
        }
    }
    return newObj;
};


async function seedCollection(batch: any, collectionName: string, data: any[]) {
    if (!db) return;
    data.forEach((item) => {
        const docId = item.id;
        if (!docId && collectionName !== 'users') { // users have uid, not id
             const itemWithId = { ...item, id: item.uid };
             if (itemWithId.id) {
                const docRef = doc(db, collectionName, itemWithId.id);
                batch.set(docRef, cleanData(itemWithId));
             }
             return;
        }
        if (!docId) {
            console.warn(`Skipping item in ${collectionName} due to missing id:`, item);
            return;
        }
        const docRef = doc(db, collectionName, docId);
        batch.set(docRef, cleanData(item));
    });
}

export async function seedDatabase(): Promise<{ success: boolean, message: string }> {
    if (!db) {
        return { success: false, message: "Firestore is not available." };
    }

    try {
        console.log("Starting database seeding process...");
        const batch = writeBatch(db);
        
        // Firestore uses 'uid' for users, but our mock data might use 'id'. Let's be consistent.
        const usersWithId = mockUsers.map(u => ({ ...u, id: u.uid }));

        await seedCollection(batch, 'users', usersWithId);
        await seedCollection(batch, 'vehicles', mockVehicles);
        await seedCollection(batch, 'maintenanceItems', mockMaintenance);
        await seedCollection(batch, 'todos', mockTodos);
        await seedCollection(batch, 'customizations', mockCustomizations);
        await seedCollection(batch, 'favoriteSpots', mockFavoriteSpots);
        await seedCollection(batch, 'savedRoutes', mockSavedRoutes);
        await seedCollection(batch, 'adventurePosts', mockAdventurePosts);
        await seedCollection(batch, 'workshops', mockWorkshops);
        
        await batch.commit();
        console.log("Database seeding completed successfully.");
        return { success: true, message: "Database seeded successfully!" };
    } catch (error: any) {
        console.error("Error seeding database:", error);
        return { success: false, message: `Seeding failed: ${error.message}` };
    }
}
