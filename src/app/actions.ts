
'use server';

import {
  generateRouteSuggestion,
  type GenerateRouteSuggestionInput,
  type GenerateRouteSuggestionOutput,
} from '@/ai/flows/ai-route-suggestion';
import { db } from '@/lib/firebase';
import { 
    users as mockUsers, 
    rides as mockRides, 
    maintenanceItems as mockMaintenance, 
    customizations as mockCustomizations, 
    tasks as mockTasks, 
    savedRoutes as mockSavedRoutes, 
    workshops as mockWorkshops, 
    adventurePosts as mockAdventurePosts, 
    favoriteSpots as mockFavoriteSpots,
    comments as mockComments,
    moodboardItems as mockMoodboardItems
} from '@/lib/data';
import { doc, writeBatch, updateDoc, arrayUnion, arrayRemove, increment, collection, addDoc, serverTimestamp, deleteDoc } from "firebase/firestore";
import type { User, AdventurePost } from '@/lib/types';
import { cookies } from 'next/headers'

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
    cookies().set('currentUserUid', uid, { path: '/', maxAge: 60 * 60 * 24 * 7 });
}

export async function toggleLike(post: AdventurePost, userId: string, isLiked: boolean) {
    if (!db) throw new Error("Firestore not initialized");
    const postRef = doc(db, "adventurePosts", post.id);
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
    const userRef = doc(db, "users", author.uid);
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

export async function deletePost(postId: string) {
    if (!db) throw new Error("Firestore not initialized");
    const postRef = doc(db, "adventurePosts", postId);
    
    try {
        await deleteDoc(postRef);
        // In a real app, you would also delete associated comments, likes, notifications etc.
        // This is often best handled by a Firebase Function.
        return { success: true, message: "Post deleted" };
    } catch (error) {
        console.error("Error deleting post:", error);
        return { success: false, message: "Failed to delete post." };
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
    const postCounts: Record<string, number> = {};

    if (collectionName === 'adventurePosts') {
        data.forEach(post => {
            postCounts[post.author.uid] = (postCounts[post.author.uid] || 0) + 1;
        });
    }

    data.forEach((item) => {
        const docId = item.uid || item.id;
       
        if (!docId) {
            console.warn(`Skipping item in ${collectionName} due to missing id:`, item);
            return;
        }
        const docRef = doc(db, collectionName, docId);
        
        let cleanedItem = { ...item };
        if (collectionName === 'users') {
            cleanedItem.postCount = postCounts[docId] || 0;
        }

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
        
        // Seed posts first to calculate counts
        await seedCollection(batch, 'adventurePosts', mockAdventurePosts);
        // Then seed users with post counts
        await seedCollection(batch, 'users', mockUsers);

        await seedCollection(batch, 'rides', mockRides);
        await seedCollection(batch, 'maintenanceItems', mockMaintenance);
        await seedCollection(batch, 'tasks', mockTasks);
        await seedCollection(batch, 'customizations', mockCustomizations);
        await seedCollection(batch, 'favoriteSpots', mockFavoriteSpots);
        await seedCollection(batch, 'savedRoutes', mockSavedRoutes);
        await seedCollection(batch, 'workshops', mockWorkshops);
        await seedCollection(batch, 'comments', mockComments);
        await seedCollection(batch, 'moodboardItems', mockMoodboardItems);
        
        await batch.commit();
        console.log("Database seeding completed successfully.");
        return { success: true, message: "Database seeded successfully!" };
    } catch (error: any) {
        console.error("Error seeding database:", error);
        return { success: false, message: `Seeding failed: ${error.message}` };
    }
}
