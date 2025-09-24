

import { adminDb } from "@/lib/firebase-admin";
import type { Vehicle, User } from "@/lib/types";
import GarageClient from "../garage-client";
import { vehicles as mockVehicles, users as mockUsers } from "@/lib/data";

// This is now a Server Component
export default async function VehiclesPage() {
  let initialVehicles: Vehicle[] = [];
  const currentUser = mockUsers[0]; // The first user is the logged in one

  // Try fetching from Firestore, but fall back to mock data on error
  // This approach ensures the page loads fast even if Firestore is slow or down.
  try {
    // Only attempt to fetch from Firestore if adminDb was successfully initialized.
    if (adminDb) {
      const vehiclesSnapshot = await adminDb.collection("vehicles").orderBy("createdAt", "desc").get();
      if (!vehiclesSnapshot.empty) {
        initialVehicles = vehiclesSnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Vehicle));
      } else {
        // If the collection is empty, use mock data as a starting point.
        initialVehicles = mockVehicles;
      }
    } else {
        // If adminDb is null, it means initialization failed. Use mock data.
        console.log("Firebase Admin not configured, falling back to mock data for vehicles.");
        initialVehicles = mockVehicles;
    }
  } catch (error) {
    console.error("Failed to fetch vehicles from Firestore, falling back to mock data:", error);
    initialVehicles = mockVehicles;
  }

  // Pass the server-fetched (or mock) data to the client component as a prop
  return <GarageClient initialVehicles={initialVehicles} currentUser={currentUser} />;
}
