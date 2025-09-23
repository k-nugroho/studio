
import { adminDb } from "@/lib/firebase-admin";
import type { Bike } from "@/lib/types";
import GarageClient from "./garage-client";
import { bikes } from "@/lib/data";

// This is now a Server Component
export default async function GaragePage() {
  let initialBikes: Bike[] = [];

  // Try fetching from Firestore, but fall back to mock data on error
  try {
    if (adminDb) {
      const bikesSnapshot = await adminDb.collection("bikes").get();
      initialBikes = bikesSnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Bike));
    } else {
        // If adminDb is null, it means initialization failed. Use mock data.
        console.log("Falling back to mock data for bikes.");
        initialBikes = bikes;
    }
  } catch (error) {
    console.error("Failed to fetch bikes from Firestore, falling back to mock data:", error);
    initialBikes = bikes;
  }

  // Pass the server-fetched data to the client component as a prop
  return <GarageClient initialBikes={initialBikes} />;
}
