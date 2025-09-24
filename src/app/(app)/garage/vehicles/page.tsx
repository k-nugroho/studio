
import GarageClient from "../garage-client";
import { getAuthenticatedUser } from "@/lib/auth";
import { AlertCircle } from "lucide-react";
import VehicleCardSkeleton from "@/components/garage/vehicle-card-skeleton";
import { collection, getDocs, query, where } from "firebase/firestore";
import { db } from "@/lib/firebase";
import type { Vehicle } from "@/lib/types";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";

export default async function VehiclesPage() {
  const currentUser = await getAuthenticatedUser();
  
  if (!currentUser) {
    return (
       <div className="space-y-8">
         <div className="flex items-center justify-between">
            <h1 className="text-3xl font-bold">My Vehicles</h1>
         </div>
          <Alert variant="destructive">
            <AlertCircle className="h-4 w-4" />
            <AlertTitle>Error Loading Vehicles</AlertTitle>
            <AlertDescription>You must be logged in to view your vehicles.</AlertDescription>
          </Alert>
       </div>
    )
  }

  const q = query(collection(db, "vehicles"), where("ownerId", "==", currentUser.uid));
  const vehiclesSnapshot = await getDocs(q);
  const vehicles = vehiclesSnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Vehicle));

  return <GarageClient userVehicles={vehicles} currentUser={currentUser} />;
}
