
'use client';

import type { Vehicle, User } from "@/lib/types";
import GarageClient from "../garage-client";
import { users as mockUsers, vehicles as mockVehicles } from "@/lib/data";
import { useEffect, useState } from "react";
import { Loader2 } from "lucide-react";
import { useAuth } from "@/hooks/use-auth";

export default function VehiclesPage() {
  const { user: currentUser, isLoading: isAuthLoading } = useAuth();
  const [userVehicles, setUserVehicles] = useState<Vehicle[]>([]);
  const [isDataLoading, setIsDataLoading] = useState(true);

  useEffect(() => {
    // Simulate fetching data to demonstrate skeleton loader
    const timer = setTimeout(() => {
        if (currentUser) {
            const filteredVehicles = mockVehicles.filter(v => v.ownerId === currentUser.uid);
            setUserVehicles(filteredVehicles);
        }
        setIsDataLoading(false);
    }, 1500); // 1.5 second delay

    return () => clearTimeout(timer);
  }, [currentUser]);

  if (isAuthLoading || !currentUser) {
    return (
        <div className="flex justify-center items-center h-full">
            <Loader2 className="w-8 h-8 animate-spin text-primary" />
        </div>
    );
  }

  return <GarageClient initialVehicles={userVehicles} currentUser={currentUser} isLoading={isDataLoading} />;
}
