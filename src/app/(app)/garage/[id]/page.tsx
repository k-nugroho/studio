

'use client';

import { notFound, useRouter } from 'next/navigation';
import VehicleDetailClient from './vehicle-detail-client';
import React, { useEffect, useState } from 'react';
import { doc, onSnapshot }from 'firebase/firestore';
import { db } from '@/lib/firebase';
import type { Vehicle } from '@/lib/types';
import { Loader2 } from 'lucide-react';
import { useAuth } from '@/hooks/use-auth.tsx';

export default function VehicleDetailPage({ params }: { params: { id: string } }) {
  const [vehicle, setVehicle] = useState<Vehicle | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const resolvedParams = React.use(params);
  const vehicleId = resolvedParams.id;
  const { user, isLoading: isAuthLoading } = useAuth();
  const router = useRouter();

  useEffect(() => {
    if (isAuthLoading) {
      return; // Wait until auth state is determined
    }
    if (!user) {
        setError("You must be logged in to view this page.");
        setIsLoading(false);
        return;
    };
    if (!vehicleId) {
      setError("No vehicle ID provided.");
      setIsLoading(false);
      return;
    }

    const docRef = doc(db, 'vehicles', vehicleId);
    const unsubscribe = onSnapshot(docRef, (docSnap) => {
      if (docSnap.exists()) {
        const vehicleData = { id: docSnap.id, ...docSnap.data() } as Vehicle;
        // The ownerId check should be done with security rules, not on the client.
        // This client-side check can fail due to race conditions with the auth state.
        setVehicle(vehicleData);
        setError(null);
      } else {
        setError("Vehicle not found.");
      }
      setIsLoading(false);
    }, (err) => {
      console.error("Error fetching vehicle:", err);
      setError("Failed to load vehicle data.");
      setIsLoading(false);
    });

    return () => unsubscribe();
  }, [vehicleId, user, isAuthLoading, router]);

  if (isLoading || isAuthLoading) {
    return (
      <div className="flex justify-center items-center h-full">
        <Loader2 className="w-8 h-8 animate-spin text-primary" />
      </div>
    );
  }

  if (error || !vehicle) {
    // This will trigger the not-found UI
    notFound();
  }

  return <VehicleDetailClient vehicle={vehicle} />;
}
