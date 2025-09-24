

'use client';

import { notFound } from 'next/navigation';
import ManageMaintenanceClient from './maintenance-client';
import React, { useState, useEffect } from 'react';
import { doc, onSnapshot }from 'firebase/firestore';
import { db } from '@/lib/firebase';
import { Loader2 } from 'lucide-react';
import { useAuth } from '@/hooks/use-auth.tsx';

export default function ManageMaintenancePage({ params }: { params: { id: string } }) {
  const resolvedParams = React.use(params);
  const vehicleId = resolvedParams.id;
  const { user, isLoading: isAuthLoading } = useAuth();
  const [vehicleExists, setVehicleExists] = useState<boolean | null>(null);

  useEffect(() => {
    if (isAuthLoading) return;
    if (!user) {
        setVehicleExists(false);
        return;
    };
    if (!vehicleId) {
      setVehicleExists(false);
      return;
    }

    const docRef = doc(db, 'vehicles', vehicleId);
    const unsubscribe = onSnapshot(docRef, (docSnap) => {
      if (docSnap.exists() && docSnap.data().ownerId === user.uid) {
        setVehicleExists(true);
      } else {
        setVehicleExists(false);
      }
    }, (err) => {
      console.error("Error checking vehicle existence:", err);
      setVehicleExists(false);
    });

    return () => unsubscribe();
  }, [vehicleId, user, isAuthLoading]);

  if (vehicleExists === null) {
    return <div className="flex justify-center items-center h-64"><Loader2 className="w-8 h-8 animate-spin text-primary" /></div>;
  }
  
  if (!vehicleExists) {
    notFound();
  }
  
  return <ManageMaintenanceClient vehicleId={vehicleId} />;
}
