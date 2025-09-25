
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


export async function seedDatabase(): Promise<{ success: boolean, message: string }> {
    console.warn("Database seeding has been disabled in this environment.");
    return { success: false, message: "Database seeding is not available." };
}
