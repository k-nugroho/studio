
'use client';

import { adminDb } from "@/lib/firebase-admin";
import type { Vehicle, User } from "@/lib/types";
import GarageClient from "../garage-client";
import { vehicles as mockVehicles, users as mockUsers } from "@/lib/data";
import { useEffect, useState } from "react";
import { Loader2 } from "lucide-react";

// This is now a Server Component
export default function VehiclesPage() {
  const [initialVehicles, setInitialVehicles] = useState<Vehicle[]>(mockVehicles);
  const [currentUser, setCurrentUser] = useState<User | null>(null);

  useEffect(() => {
    const userJson = localStorage.getItem('currentUser');
    if (userJson) {
        setCurrentUser(JSON.parse(userJson));
    } else {
        setCurrentUser(mockUsers[0]);
    }
    
    // In a real app with server-side fetching, we'd pass this from a server component.
    // For this mock, we just use the static data.
    setInitialVehicles(mockVehicles);
  }, []);

  if (!currentUser) {
    return (
        <div className="flex justify-center items-center h-full">
            <Loader2 className="w-8 h-8 animate-spin text-primary" />
        </div>
    );
  }

  // Pass the server-fetched (or mock) data to the client component as a prop
  return <GarageClient initialVehicles={initialVehicles} currentUser={currentUser} />;
}

    