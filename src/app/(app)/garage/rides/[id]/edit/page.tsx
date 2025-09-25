
'use client';

import EditRideClient from './edit-ride-client';
import React, { useState, useEffect } from 'react';
import { doc, onSnapshot }from 'firebase/firestore';
import { db } from '@/lib/firebase';
import type { Ride } from '@/lib/types';
import { Loader2 } from 'lucide-react';
import { notFound } from 'next/navigation';

export default function EditRidePage({ params }: { params: { id: string } }) {
  const [ride, setRide] = useState<Ride | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const resolvedParams = React.use(params);
  const rideId = resolvedParams.id;

  useEffect(() => {
    if (!rideId) {
        setIsLoading(false);
        return;
    }
    const docRef = doc(db, 'rides', rideId);
    const unsubscribe = onSnapshot(docRef, (docSnap) => {
        if (docSnap.exists()) {
            setRide({ id: docSnap.id, ...docSnap.data() } as Ride);
        } else {
            setRide(null);
        }
        setIsLoading(false);
    });

    return () => unsubscribe();
  }, [rideId]);

  if (isLoading) {
    return <div className="flex justify-center items-center h-64"><Loader2 className="w-8 h-8 animate-spin text-primary" /></div>;
  }
  
  if (!ride) {
      notFound();
  }

  return <EditRideClient ride={ride} />;
}
