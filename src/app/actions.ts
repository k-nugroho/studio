
'use server';

import {
  generateRouteSuggestion,
  type GenerateRouteSuggestionInput,
  type GenerateRouteSuggestionOutput,
} from '@/ai/flows/ai-route-suggestion';
import { doc, updateDoc, arrayUnion, arrayRemove, increment, collection, addDoc, serverTimestamp, deleteDoc } from "firebase/firestore";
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
    // In a real app, you'd import a properly configured admin db instance
    // For this demo, we can't do that, so this action will fail if called server-side.
    // const postRef = doc(db, "adventurePosts", post.id);
    // ...
    console.log("Like toggled for post:", post.id, "by user:", userId);
    return { success: true, message: "Like status toggled (simulated)." };
}

export async function toggleCommentLike(commentId: string, userId: string, isLiked: boolean) {
    // const commentRef = doc(db, "comments", commentId);
    // ...
    console.log("Comment like toggled for comment:", commentId, "by user:", userId);
    return { success: true, message: "Comment like status toggled (simulated)." };
}

export async function addComment(postId: string, author: User, text: string, replyingTo?: string) {
    // const postRef = doc(db, "adventurePosts", postId);
    // ...
     console.log("Comment added to post:", postId, "by user:", author.uid);
    return { success: true, message: "Comment added (simulated)." };
}

export async function deletePost(postId: string) {
    // const postRef = doc(db, "adventurePosts", postId);
    // ...
    console.log("Post deleted:", postId);
    return { success: true, message: "Post deleted (simulated)." };
}

export async function seedDatabase(): Promise<{ success: boolean, message: string }> {
    console.warn("Database seeding has been disabled in this environment.");
    return { success: false, message: "Database seeding is not available." };
}
