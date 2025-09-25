

'use client';

import { notFound, useRouter } from 'next/navigation';
import RideDetailClient from './ride-detail-client';
import React, { useEffect, useState } from 'react';
import { doc, onSnapshot }from 'firebase/firestore';
import { db } from '@/lib/firebase';
import type { Ride } from '@/lib/types';
import { Loader2 } from 'lucide-react';
import { useAuth } from '@/hooks/use-auth';

export default function RideDetailPage({ params }: { params: { id: string } }) {
  const [ride, setRide] = useState<Ride | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const resolvedParams = React.use(params);
  const rideId = resolvedParams.id;
  const { user, isLoading: isAuthLoading } = useAuth();
  const router = useRouter();

  useEffect(() => {
    if (isAuthLoading) {
      return; // Wait until auth state is determined
    }
    if (!user) {
        // This is handled in the layout, but as a safeguard.
        // router.push('/login'); 
        return;
    };
    if (!rideId) {
      setError("No ride ID provided.");
      setIsLoading(false);
      return;
    }

    const docRef = doc(db, 'rides', rideId);
    const unsubscribe = onSnapshot(docRef, (docSnap) => {
      if (docSnap.exists()) {
        const rideData = { id: docSnap.id, ...docSnap.data() } as Ride;
        // The ownerId check should be done with security rules, not on the client.
        // This client-side check can fail due to race conditions with the auth state.
        setRide(rideData);
        setError(null);
      } else {
        setError("Ride not found.");
      }
      setIsLoading(false);
    }, (err) => {
      console.error("Error fetching ride:", err);
      setError("Failed to load ride data.");
      setIsLoading(false);
    });

    return () => unsubscribe();
  }, [rideId, user, isAuthLoading, router]);

  if (isLoading || isAuthLoading) {
    return (
      <div className="flex justify-center items-center h-full">
        <Loader2 className="w-8 h-8 animate-spin text-primary" />
      </div>
    );
  }

  if (error || !ride) {
    // This will trigger the not-found UI
    notFound();
  }

  return <RideDetailClient ride={ride} />;
}
