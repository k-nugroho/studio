
'use client';

import GarageClient from "../garage-client";
import { vehicles as allVehicles } from "@/lib/data";
import { useAuth } from "@/hooks/use-auth";
import { Loader2 } from "lucide-react";

export default function VehiclesPage() {
  const { user: currentUser, isLoading: isAuthLoading } = useAuth();

  if (isAuthLoading || !currentUser) {
    return (
        <div className="flex justify-center items-center h-full">
            <Loader2 className="w-8 h-8 animate-spin text-primary" />
        </div>
    );
  }

  // Directly filter the imported data. This ensures the list is always up-to-date
  // when the component re-renders after router.refresh().
  const userVehicles = allVehicles.filter(v => v.ownerId === currentUser.uid);

  return <GarageClient userVehicles={userVehicles} currentUser={currentUser} />;
}
