

'use client';

import AddMaintenanceClient from './add-maintenance-client';
import React from 'react';
import { onSnapshot, doc } from 'firebase/firestore';
import { db } from '@/lib/firebase';
import { Loader2 } from 'lucide-react';
import { useState, useEffect } from 'react';
import { notFound } from 'next/navigation';

export default function AddMaintenancePage({ params }: { params: { id: string } }) {
  const [isLoading, setIsLoading] = useState(true);
  const [vehicleExists, setVehicleExists] = useState(false);
  const resolvedParams = React.use(params);
  const vehicleId = resolvedParams.id;
  
  useEffect(() => {
    if (!vehicleId) {
        setIsLoading(false);
        return;
    }
    const docRef = doc(db, 'vehicles', vehicleId);
    const unsubscribe = onSnapshot(docRef, (docSnap) => {
        setVehicleExists(docSnap.exists());
        setIsLoading(false);
    });
    return () => unsubscribe();
  }, [vehicleId]);

  if (isLoading) {
    return <div className="flex justify-center items-center h-64"><Loader2 className="w-8 h-8 animate-spin" /></div>;
  }
  if (!vehicleExists) {
    notFound();
  }

  return <AddMaintenanceClient vehicleId={vehicleId} />;
}

    
