import LoginClient from './login-client';
import { collection, getDocs } from 'firebase/firestore';
import { db } from '@/lib/firebase';
import type { User } from '@/lib/types';
import { users as mockUsers } from '@/lib/data';

// This is a Server Component. It fetches data on the server.
export default async function LoginPage() {
  let users: User[] = [];
  let error: string | null = null;

  try {
    if (db) {
      const usersSnapshot = await getDocs(collection(db, 'users'));
      if (!usersSnapshot.empty) {
        users = usersSnapshot.docs.map(doc => doc.data() as User);
      }
    } else {
        // This case is unlikely but provides a fallback.
        console.warn("Firestore not available on server, cannot fetch users.");
    }
  } catch (e) {
    console.error("Failed to fetch users server-side:", e);
    error = "Could not connect to the database to fetch user list.";
    // In case of error, we can still allow login with a default user.
    users = []; 
  }
  
  // It then passes the data to the Client Component.
  return <LoginClient initialUsers={users} initialError={error} />;
}
