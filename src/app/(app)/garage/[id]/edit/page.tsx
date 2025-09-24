

'use client';

import EditVehicleClient from './edit-vehicle-client';
import React, { useState, useEffect } from 'react';
import { doc, onSnapshot }from 'firebase/firestore';
import { db } from '@/lib/firebase';
import type { Vehicle } from '@/lib/types';
import { Loader2 } from 'lucide-react';
import { notFound } from 'next/navigation';

export default function EditVehiclePage({ params }: { params: { id: string } }) {
  const [vehicle, setVehicle] = useState<Vehicle | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const resolvedParams = React.use(params);
  const vehicleId = resolvedParams.id;

  useEffect(() => {
    if (!vehicleId) {
        setIsLoading(false);
        return;
    }
    const docRef = doc(db, 'vehicles', vehicleId);
    const unsubscribe = onSnapshot(docRef, (docSnap) => {
        if (docSnap.exists()) {
            setVehicle({ id: docSnap.id, ...docSnap.data() } as Vehicle);
        } else {
            setVehicle(null);
        }
        setIsLoading(false);
    });

    return () => unsubscribe();
  }, [vehicleId]);

  if (isLoading) {
    return <div className="flex justify-center items-center h-64"><Loader2 className="w-8 h-8 animate-spin text-primary" /></div>;
  }
  
  if (!vehicle) {
      notFound();
  }

  return <EditVehicleClient vehicle={vehicle} />;
}

    
