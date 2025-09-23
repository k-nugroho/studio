
import { adminDb } from "@/lib/firebase-admin";
import type { Bike } from "@/lib/types";
import GarageClient from "./garage-client";

// This is now a Server Component
export default async function GaragePage() {
  // Fetch data on the server
  const bikesSnapshot = await adminDb.collection("bikes").get();
  const initialBikes = bikesSnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Bike));

  // Pass the server-fetched data to the client component as a prop
  return <GarageClient initialBikes={initialBikes} />;
}
