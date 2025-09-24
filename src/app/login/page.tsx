
import { collection, getDocs, writeBatch, doc } from "firebase/firestore";
import { db } from "@/lib/firebase";
import type { User } from "@/lib/types";
import { users as mockUsers } from "@/lib/data";
import LoginClient from "./login-client";

async function getUsers() {
    if (!db) {
        console.error("Database connection is not available.");
        throw new Error("Database connection is not available. Please check your Firebase configuration.");
    }

    try {
        const usersCollectionRef = collection(db, "users");
        const querySnapshot = await getDocs(usersCollectionRef);
        
        if (querySnapshot.empty) {
            console.log("No users found. Seeding database...");
            const batch = writeBatch(db);
            mockUsers.forEach(user => {
                const userRef = doc(db, "users", user.uid);
                batch.set(userRef, user);
            });
            await batch.commit();
            console.log("Database seeded successfully.");
            // After seeding, return the mock users directly
            return mockUsers;
        } else {
            // If data exists, map it from the snapshot
            return querySnapshot.docs.map(doc => doc.data() as User);
        }
    } catch (e) {
        console.error("Error fetching or seeding users: ", e);
        // This error will be caught by Next.js and can be handled by an error.js file
        throw new Error("Could not load or initialize users. Please check your Firestore setup and security rules.");
    }
}

export default async function LoginPage() {
  // Fetch users on the server
  const users = await getUsers();

  // Pass the fetched users to a client component
  return <LoginClient users={users} />;
}
