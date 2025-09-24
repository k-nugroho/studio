
'use client';

import GarageClient from "../garage-client";
import { useAuth } from "@/hooks/use-auth";
import { Loader2, AlertCircle } from "lucide-react";
import VehicleCardSkeleton from "@/components/garage/vehicle-card-skeleton";
import { collection, onSnapshot, query, where } from "firebase/firestore";
import { db } from "@/lib/firebase";
import { useEffect, useState } from "react";
import type { Vehicle } from "@/lib/types";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";

export default function VehiclesPage() {
  const { user: currentUser, isLoading: isAuthLoading } = useAuth();
  const [vehicles, setVehicles] = useState<Vehicle[]>([]);
  const [isLoadingVehicles, setIsLoadingVehicles] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    // This effect now only depends on the user's UID.
    // It will run once the currentUser is available.
    if (currentUser?.uid) {
      const q = query(collection(db, "vehicles"), where("ownerId", "==", currentUser.uid));
      const unsubscribe = onSnapshot(q, (querySnapshot) => {
        const vehiclesData = querySnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Vehicle));
        setVehicles(vehiclesData);
        setError(null);
        setIsLoadingVehicles(false);
      }, (err) => {
        console.error("Error fetching vehicles: ", err);
        setError("Failed to load your vehicles. Please try refreshing the page.");
        setIsLoadingVehicles(false);
      });

      return () => unsubscribe();
    } else if (!isAuthLoading) {
        // If auth is done and there's still no user, set an error.
        setError("You must be logged in to view your vehicles.");
        setIsLoadingVehicles(false);
    }
  }, [currentUser?.uid, isAuthLoading]);

  // The combined loading state is now simpler.
  // We show skeletons if we are waiting for auth OR for vehicles.
  if (isAuthLoading || isLoadingVehicles) {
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
