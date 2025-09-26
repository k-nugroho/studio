
'use client';

import ManageMaintenanceClient from './maintenance-client';
import React, { useState, useEffect } from 'react';
import { doc, onSnapshot }from 'firebase/firestore';
import { db } from '@/lib/firebase';
import { Loader2 } from 'lucide-react';
import { useAuth } from '@/hooks/use-auth.tsx';
import { notFound } from 'next/navigation';

export default function ManageMaintenancePage({ params }: { params: { id: string } }) {
  const resolvedParams = React.use(params);
  const rideId = resolvedParams.id;
  const { user, isLoading: isAuthLoading } = useAuth();
  const [rideExists, setRideExists] = useState<boolean | null>(null);

  useEffect(() => {
    if (isAuthLoading) return;
    if (!user) {
        setRideExists(false);
        return;
    };
    if (!rideId) {
      setRideExists(false);
      return;
    }

    const docRef = doc(db, 'rides', rideId);
    const unsubscribe = onSnapshot(docRef, (docSnap) => {
      if (docSnap.exists() && docSnap.data().ownerId === user.uid) {
        setRideExists(true);
      } else {
        setRideExists(false);
      }
    }, (err) => {
      console.error("Error checking ride existence:", err);
      setRideExists(false);
    });

    return () => unsubscribe();
  }, [rideId, user, isAuthLoading]);

  if (rideExists === null) {
    return <div className="flex justify-center items-center h-64"><Loader2 className="w-8 h-8 animate-spin text-primary" /></div>;
  }
  
  if (!rideExists) {
    notFound();
  }
  
  return <ManageMaintenanceClient rideId={rideId} />;
}
