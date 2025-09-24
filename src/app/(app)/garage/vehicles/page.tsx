
'use client';

import { db } from "@/lib/firebase";
import type { Vehicle, User } from "@/lib/types";
import GarageClient from "../garage-client";
import { users as mockUsers } from "@/lib/data";
import { useEffect, useState } from "react";
import { Loader2 } from "lucide-react";
import { collection, onSnapshot, query, where } from "firebase/firestore";
import { useAuth } from "@/hooks/use-auth";

// This is now a Client Component that fetches data
export default function VehiclesPage() {
  const [initialVehicles, setInitialVehicles] = useState<Vehicle[]>([]);
  const { user: currentUser, isLoading: isAuthLoading } = useAuth();
  const [isDataLoading, setIsDataLoading] = useState(true);

  useEffect(() => {
    if (!currentUser || !db) return;

    const q = query(collection(db, "vehicles"), where("ownerId", "==", currentUser.uid));
    
    const unsubscribe = onSnapshot(q, (querySnapshot) => {
      const vehiclesData: Vehicle[] = [];
      querySnapshot.forEach((doc) => {
        vehiclesData.push({ id: doc.id, ...doc.data() } as Vehicle);
      });
      setInitialVehicles(vehiclesData);
      setIsDataLoading(false);
    }, (error) => {
      console.error("Error fetching vehicles:", error);
      setIsDataLoading(false);
    });

    // Cleanup subscription on unmount
    return () => unsubscribe();
  }, [currentUser]);

  if (isAuthLoading || isDataLoading) {
    return (
        <div className="flex justify-center items-center h-full">
            <Loader2 className="w-8 h-8 animate-spin text-primary" />
        </div>
    );
  }

  // Pass the server-fetched (or mock) data to the client component as a prop
  return <GarageClient initialVehicles={initialVehicles} currentUser={currentUser!} />;
}

    