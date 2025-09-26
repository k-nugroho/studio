
'use client';

import EditMaintenanceClient from './edit-maintenance-client';
import React from 'react';
import { notFound } from 'next/navigation';
import { useAuth } from '@/hooks/use-auth.tsx';
import { Loader2 } from 'lucide-react';
import { useState, useEffect } from 'react';
import { doc, onSnapshot } from 'firebase/firestore';
import { db } from '@/lib/firebase';

export default function EditMaintenancePage({ params }: { params: { id: string, maintId: string } }) {
  const resolvedParams = React.use(params);
  const { id: rideId, maintId } = resolvedParams;
  const { user, isLoading: isAuthLoading } = useAuth();
  const [hasAccess, setHasAccess] = useState<boolean | null>(null);

  useEffect(() => {
    if (isAuthLoading) return;
    if (!user) {
        setHasAccess(false);
        return;
    }
    
    const docRef = doc(db, 'maintenanceItems', maintId);
    const unsubscribe = onSnapshot(docRef, (docSnap) => {
      if (docSnap.exists() && docSnap.data().ownerId === user.uid) {
        setHasAccess(true);
      } else {
        setHasAccess(false);
      }
    });
    
    return () => unsubscribe();
  }, [maintId, user, isAuthLoading]);

  if (hasAccess === null) {
      return <div className="flex justify-center items-center h-64"><Loader2 className="w-8 h-8 animate-spin text-primary" /></div>;
  }

  if (!hasAccess) {
      notFound();
  }

  return <EditMaintenanceClient rideId={rideId} maintId={maintId} />;
}
