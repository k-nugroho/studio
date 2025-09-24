
import { adminDb } from "@/lib/firebase-admin";
import type { User } from "@/lib/types";
import { users as mockUsers } from "@/lib/data";
import LoginClient from "./login-client";

async function getUsers() {
    if (!adminDb) {
        console.error("Admin database connection is not available.");
        // Fallback to mock data if admin DB isn't configured.
        // This is useful for environments where server-side secrets aren't available.
        return mockUsers;
    }

    try {
        const usersCollectionRef = adminDb.collection("users");
        const querySnapshot = await usersCollectionRef.get();
        
        if (querySnapshot.empty) {
            console.log("No users found in Firestore. Seeding database via Admin SDK...");
            const batch = adminDb.batch();
            mockUsers.forEach(user => {
                const userRef = adminDb.collection("users").doc(user.uid);
                batch.set(userRef, user);
            });
            await batch.commit();
            console.log("Database seeded successfully with users.");
            return mockUsers;
        } else {
            return querySnapshot.docs.map(doc => doc.data() as User);
        }
    } catch (e) {
        console.error("Error fetching or seeding users with Admin SDK: ", e);
        throw new Error("Could not load or initialize users. Please check your server-side Firebase configuration and permissions.");
    }
}

export default async function LoginPage() {
  const users = await getUsers();
  return <LoginClient users={users} />;
}
