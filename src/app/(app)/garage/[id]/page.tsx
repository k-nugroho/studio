
'use client';

import { notFound } from 'next/navigation';
import VehicleDetailClient from './vehicle-detail-client';
import React, { useEffect, useState } from 'react';
import { doc, onSnapshot } from 'firebase/firestore';
import { db } from '@/lib/firebase';
import type { Vehicle } from '@/lib/types';
import { Loader2 } from 'lucide-react';

export default function VehicleDetailPage({ params }: { params: { id: string } }) {
  const [vehicle, setVehicle] = useState<Vehicle | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const resolvedParams = React.use(params);
  const vehicleId = resolvedParams.id;

  useEffect(() => {
    if (!vehicleId) {
      setError("No vehicle ID provided.");
      setIsLoading(false);
      return;
    }

    const docRef = doc(db, 'vehicles', vehicleId);
    const unsubscribe = onSnapshot(docRef, (docSnap) => {
      if (docSnap.exists()) {
        setVehicle({ id: docSnap.id, ...docSnap.data() } as Vehicle);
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
  }, [vehicleId]);

  if (isLoading) {
    return (
      <div className="flex justify-center items-center h-full">
        <Loader2 className="w-8 h-8 animate-spin text-primary" />
      </div>
    );
  }

  if (error) {
    // This will trigger the not-found UI
    notFound();
  }
  
  if (!vehicle) {
      // Should be covered by the error state, but as a fallback
      notFound();
  }

  return <VehicleDetailClient vehicle={vehicle} />;
}
