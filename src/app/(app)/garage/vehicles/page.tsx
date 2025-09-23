

import { adminDb } from "@/lib/firebase-admin";
import type { Vehicle } from "@/lib/types";
import GarageClient from "../garage-client";
import { vehicles } from "@/lib/data";

// This is now a Server Component
export default async function VehiclesPage() {
  let initialVehicles: Vehicle[] = [];

  // Try fetching from Firestore, but fall back to mock data on error
  try {
    if (adminDb) {
      const vehiclesSnapshot = await adminDb.collection("vehicles").get();
      initialVehicles = vehiclesSnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Vehicle));
    } else {
        // If adminDb is null, it means initialization failed. Use mock data.
        console.log("Falling back to mock data for vehicles.");
        initialVehicles = vehicles;
    }
  } catch (error) {
    console.error("Failed to fetch vehicles from Firestore, falling back to mock data:", error);
    initialVehicles = vehicles;
  }

  // Pass the server-fetched data to the client component as a prop
  return <GarageClient initialVehicles={initialVehicles} />;
}
