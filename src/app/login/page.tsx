
import { adminDb, isAdminInitialized } from "@/lib/firebase-admin";
import type { User } from "@/lib/types";
import { users as mockUsers } from "@/lib/data";
import LoginClient from "./login-client";

async function getUsers(): Promise<User[]> {
    if (!isAdminInitialized || !adminDb) {
        // This case should ideally not be hit if the credentials are correct.
        // It acts as a fallback for catastrophic failure of admin init.
        console.error("Admin database connection is not available. Falling back to mock data for client.");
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
            console.log("Database seeded successfully with users. Returning mock users for initial render.");
            return mockUsers;
        } else {
            return querySnapshot.docs.map(doc => doc.data() as User);
        }
    } catch (e) {
        console.error("Error fetching or seeding users with Admin SDK: ", e);
        // In case of a runtime error (e.g., permissions), fall back to mock data
        // to allow the client to at least render.
        return mockUsers;
    }
}

export default async function LoginPage() {
  const users = await getUsers();
  return <LoginClient users={users} />;
}
