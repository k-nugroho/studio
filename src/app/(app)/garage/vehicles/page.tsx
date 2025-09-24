
'use client';

import GarageClient from "../garage-client";
import { useAuth } from "@/hooks/use-auth";
import { Loader2 } from "lucide-react";
import VehicleCardSkeleton from "@/components/garage/vehicle-card-skeleton";
import { collection, onSnapshot, query, where } from "firebase/firestore";
import { db } from "@/lib/firebase";
import { useEffect, useState } from "react";
import type { Vehicle } from "@/lib/types";

export default function VehiclesPage() {
  const { user: currentUser, isLoading: isAuthLoading } = useAuth();
  const [vehicles, setVehicles] = useState<Vehicle[]>([]);
  const [isLoadingVehicles, setIsLoadingVehicles] = useState(true);

  useEffect(() => {
    if (!currentUser) return;

    const q = query(collection(db, "vehicles"), where("ownerId", "==", currentUser.uid));
    const unsubscribe = onSnapshot(q, (querySnapshot) => {
      const vehiclesData = querySnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Vehicle));
      setVehicles(vehiclesData);
      setIsLoadingVehicles(false);
    }, (error) => {
      console.error("Error fetching vehicles: ", error);
      setIsLoadingVehicles(false);
    });

    return () => unsubscribe();
  }, [currentUser]);


  if (isAuthLoading || !currentUser) {
    return (
        <div className="flex justify-center items-center h-full">
            <Loader2 className="w-8 h-8 animate-spin text-primary" />
        </div>
    );
  }
  
  if (isLoadingVehicles) {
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

  return <GarageClient userVehicles={vehicles} currentUser={currentUser} />;
}
