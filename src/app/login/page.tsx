
import { collection, getDocs, writeBatch, doc } from "firebase/firestore";
import { db } from "@/lib/firebase";
import { users as mockUsers } from "@/lib/data";
import type { User } from "@/lib/types";
import LoginClient from './login-client';

async function getUsers() {
    if (!db) {
        console.error("Firestore database is not available.");
        return [];
    }

    try {
        const usersCollectionRef = collection(db, "users");
        const querySnapshot = await getDocs(usersCollectionRef);
        
        if (querySnapshot.empty) {
          console.log("No users found in Firestore. Seeding database...");
          const batch = writeBatch(db);
          mockUsers.forEach(user => {
            const userRef = doc(db, "users", user.uid);
            batch.set(userRef, user);
          });
          await batch.commit();
          console.log("Database seeded successfully with users.");
          return mockUsers;
        } else {
          const fetchedUsers = querySnapshot.docs.map(doc => doc.data() as User);
          return fetchedUsers;
        }
      } catch (e) {
        console.error("Error fetching or seeding users: ", e);
        // In case of a server-side error, we can fall back to local mock data
        // to at least allow the page to render.
        return mockUsers;
      }
}

export const dynamic = 'force-dynamic';

export default async function LoginPage() {
    const users = await getUsers();
    return <LoginClient users={users} />;
}
