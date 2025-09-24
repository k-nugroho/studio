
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
    favoriteSpots as mockFavoriteSpots,
    comments as mockComments
} from '@/lib/data';
import { doc, writeBatch, updateDoc, arrayUnion, arrayRemove, increment, collection, addDoc, serverTimestamp } from "firebase/firestore";
import type { User } from '@/lib/types';
import { cookies } from 'next/headers'
import { redirect } from 'next/navigation';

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

export async function switchUser(uid: string) {
    cookies().set('currentUserUid', uid, { path: '/' });
    // After setting the cookie, redirect from the server.
    // This is more robust than a client-side redirect.
    redirect('/home');
}

export async function toggleLike(postId: string, userId: string, isLiked: boolean) {
    if (!db) throw new Error("Firestore not initialized");
    const postRef = doc(db, "adventurePosts", postId);
    const time = serverTimestamp();

    try {
        if (isLiked) {
            await updateDoc(postRef, {
                likes: arrayRemove(userId),
                likeCount: increment(-1),
            });
            return { success: true, message: "Post unliked" };
        } else {
            await updateDoc(postRef, {
                likes: arrayUnion(userId),
                likeCount: increment(1),
                lastActivityAt: time,
            });
            return { success: true, message: "Post liked" };
        }
    } catch (error) {
        console.error("Error toggling like:", error);
        return { success: false, message: "Failed to update like status." };
    }
}

export async function toggleCommentLike(commentId: string, userId: string, isLiked: boolean) {
    if (!db) throw new Error("Firestore not initialized");
    const commentRef = doc(db, "comments", commentId);

    try {
        if (isLiked) {
            await updateDoc(commentRef, {
                likes: arrayRemove(userId),
                likeCount: increment(-1),
            });
            return { success: true, message: "Comment unliked" };
        } else {
            await updateDoc(commentRef, {
                likes: arrayUnion(userId),
                likeCount: increment(1),
            });
            return { success: true, message: "Comment liked" };
        }
    } catch (error) {
        console.error("Error toggling comment like:", error);
        return { success: false, message: "Failed to update comment like status." };
    }
}


export async function addComment(postId: string, author: User, text: string, replyingTo?: string) {
    if (!db) throw new Error("Firestore not initialized");
    
    const postRef = doc(db, "adventurePosts", postId);
    const commentsColRef = collection(db, "comments");
    const time = serverTimestamp();

    const newComment: any = {
        postId: postId,
        author: {
            uid: author.uid,
            name: author.name,
            username: author.username,
            photoURL: author.photoURL,
        },
        text: text,
        createdAt: time,
        likeCount: 0,
        likes: [],
    };

    if (replyingTo) {
        newComment.replyingTo = replyingTo;
    }

    try {
        await addDoc(commentsColRef, newComment);

        await updateDoc(postRef, {
            commentCount: increment(1),
            lastActivityAt: time,
        });

        return { success: true, message: "Comment added" };
    } catch (error) {
        console.error("Error adding comment:", error);
        return { success: false, message: "Failed to add comment." };
    }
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
        // Firestore uses 'uid' for users, but our mock data might use 'id'. Let's be consistent.
        const docId = collectionName === 'users' ? item.uid : item.id;
       
        if (!docId) {
            console.warn(`Skipping item in ${collectionName} due to missing id:`, item);
            return;
        }
        const docRef = doc(db, collectionName, docId);
        const cleanedItem = { ...item };
        // The serverTimestamp is an object, so we don't want to clean it
        if (cleanedItem.createdAt && typeof cleanedItem.createdAt !== 'object') {
            cleanedItem.createdAt = new Date(cleanedItem.createdAt);
        }
        if (cleanedItem.lastActivityAt && typeof cleanedItem.lastActivityAt !== 'object') {
            cleanedItem.lastActivityAt = new Date(cleanedItem.lastActivityAt);
        }
        batch.set(docRef, cleanData(cleanedItem));
    });
}

export async function seedDatabase(): Promise<{ success: boolean, message: string }> {
    if (!db) {
        return { success: false, message: "Firestore is not available." };
    }

    try {
        console.log("Starting database seeding process...");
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
        await seedCollection(batch, 'comments', mockComments);
        
        await batch.commit();
        console.log("Database seeding completed successfully.");
        return { success: true, message: "Database seeded successfully!" };
    } catch (error: any) {
        console.error("Error seeding database:", error);
        return { success: false, message: `Seeding failed: ${error.message}` };
    }
}
