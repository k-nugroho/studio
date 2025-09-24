
'use client';

import GarageClient from "../garage-client";
import { useAuth } from "@/hooks/use-auth";
import { AlertCircle } from "lucide-react";
import VehicleCardSkeleton from "@/components/garage/vehicle-card-skeleton";
import { collection, onSnapshot, query, where } from "firebase/firestore";
import { db } from "@/lib/firebase";
import { useEffect, useState } from "react";
import type { Vehicle } from "@/lib/types";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";

export default function VehiclesPage() {
  const { user: currentUser, isLoading: isAuthLoading } = useAuth();
  const [vehicles, setVehicles] = useState<Vehicle[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    // We can show the loading state even before auth is complete
    setIsLoading(true);

    if (isAuthLoading) {
      // Don't do anything while authentication is in progress
      return;
    }

    if (!currentUser?.uid) {
      // If auth is finished and there's no user, set an error.
      setError("You must be logged in to view your vehicles.");
      setIsLoading(false);
      return;
    }

    // If we have a user, set up the Firestore listener.
    const q = query(collection(db, "vehicles"), where("ownerId", "==", currentUser.uid));
    const unsubscribe = onSnapshot(q, (querySnapshot) => {
      const vehiclesData = querySnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Vehicle));
      setVehicles(vehiclesData);
      setError(null); // Clear previous errors on successful fetch
      setIsLoading(false);
    }, (err) => {
      console.error("Error fetching vehicles: ", err);
      setError("Failed to load your vehicles. Please try refreshing the page.");
      setIsLoading(false);
    });

    // Cleanup the listener when the component unmounts or dependencies change.
    return () => unsubscribe();
  }, [currentUser, isAuthLoading]);


  if (isLoading) {
    return (
        <div className="space-y-8">
            <div className="flex items-center justify-between">
                <div className="hidden md:block">
                    <h1 className="text-3xl font-bold">My Vehicles</h1>
                    <p className="text-muted-foreground">
                        Manage your vehicles and keep them in top shape.
                    </p>
                </div>
            </div>
            <div className="grid md:grid-cols-2 lg:grid-cols-1 xl:grid-cols-2 gap-6">
                <VehicleCardSkeleton />
                <VehicleCardSkeleton />
            </div>
        </div>
    );
  }

  if (error) {
    return (
       <div className="space-y-8">
         <div className="flex items-center justify-between">
            <h1 className="text-3xl font-bold">My Vehicles</h1>
         </div>
          <Alert variant="destructive">
            <AlertCircle className="h-4 w-4" />
            <AlertTitle>Error Loading Vehicles</AlertTitle>
            <AlertDescription>{error}</AlertDescription>
          </Alert>
       </div>
    )
  }

  // We are sure currentUser exists here because if it didn't, an error would be shown.
  return <GarageClient userVehicles={vehicles} currentUser={currentUser!} />;
}
