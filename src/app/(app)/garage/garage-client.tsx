
'use client';

import { Card, CardContent, CardDescription, CardHeader, CardTitle, CardFooter } from "@/components/ui/card"
import Image from "next/image"
import type { Ride, User } from "@/lib/types";
import Link from "next/link";
import { Separator } from "@/components/ui/separator";
import { Settings, Wrench, CircleAlert, Plus, Loader2 } from "lucide-react";
import { placeholderImages } from "@/lib/placeholder-images";
import { Button } from "@/components/ui/button";
import { useState, useEffect } from "react";
import { db } from "@/lib/firebase";
import { collection, query, where, onSnapshot } from "firebase/firestore";
import AddRideCard from "@/components/garage/add-ride-card";
import { useAuth } from "@/hooks/use-auth";
import { Alert, AlertTitle, AlertDescription } from "@/components/ui/alert";

interface RideSummary {
  maintenanceCount: number;
  customizationCount: number;
  urgentTodoCount: number;
}

export default function GarageClient() {
  const { user: currentUser, isLoading: isAuthLoading } = useAuth();
  const [userRides, setUserRides] = useState<Ride[]>([]);
  const [summaries, setSummaries] = useState<Record<string, RideSummary>>({});
  const [isLoadingRides, setIsLoadingRides] = useState(true);

  useEffect(() => {
    if (!currentUser) {
      if (!isAuthLoading) {
        setIsLoadingRides(false);
      }
      return;
    }
    
    setIsLoadingRides(true);
    const q = query(collection(db, "rides"), where("ownerId", "==", currentUser.uid));
    const unsubRides = onSnapshot(q, (snapshot) => {
      setUserRides(snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Ride)));
      setIsLoadingRides(false);
    });
    
    return () => unsubRides();
  }, [currentUser, isAuthLoading]);
  
  useEffect(() => {
    if (!userRides.length || !currentUser?.uid) return;

    const rideIds = userRides.map(v => v.id);
    if (rideIds.length === 0) return;

    const createUnsubscriber = (collectionName: string, field: keyof RideSummary) => {
      // Firestore 'in' query limitation (max 30 values)
      const chunks = [];
      for (let i = 0; i < rideIds.length; i += 30) {
          chunks.push(rideIds.slice(i, i + 30));
      }

      const unsubscribers = chunks.map(chunk => {
        const q = query(collection(db, collectionName), where("rideId", "in", chunk));
        return onSnapshot(q, (snap) => {
          const counts = snap.docs.reduce((acc, doc) => {
              const rideId = doc.data().rideId;
              acc[rideId] = (acc[rideId] || 0) + 1;
              return acc;
          }, {} as Record<string, number>);

          setSummaries(prev => {
              const newSummaries = { ...prev };
              chunk.forEach(id => {
                  newSummaries[id] = { ...(newSummaries[id] || { maintenanceCount: 0, customizationCount: 0, urgentTodoCount: 0 }), [field]: counts[id] || 0 };
              });
              return newSummaries;
          });
        });
      });
      return () => unsubscribers.forEach(unsub => unsub());
    }

    const unsubMaint = createUnsubscriber("maintenanceItems", "maintenanceCount");
    const unsubCust = createUnsubscriber("customizations", "customizationCount");

    const qTodos = query(collection(db, "tasks"), where("ownerId", "==", currentUser.uid), where("isUrgent", "==", true), where("isDone", "==", false));
    const unsubTodos = onSnapshot(qTodos, (snap) => {
       const counts = snap.docs.reduce((acc, doc) => {
            const rideId = doc.data().rideId;
            if (rideId) {
                acc[rideId] = (acc[rideId] || 0) + 1;
            }
            return acc;
        }, {} as Record<string, number>);
        setSummaries(prev => {
            const newSummaries = { ...prev };
            rideIds.forEach(id => {
                newSummaries[id] = { ...(newSummaries[id] || { maintenanceCount: 0, customizationCount: 0, urgentTodoCount: 0 }), urgentTodoCount: counts[id] || 0 };
            });
            return newSummaries;
        });
    });

    return () => {
      unsubMaint();
      unsubCust();
      unsubTodos();
    }

  }, [userRides, currentUser?.uid]);
  
  if (isAuthLoading || isLoadingRides) {
      return (
          <div className="flex justify-center items-center h-64">
              <Loader2 className="w-8 h-8 animate-spin text-primary" />
          </div>
      );
  }

  if (!currentUser) {
    return (
       <div className="space-y-8">
         <div className="flex items-center justify-between">
            <h1 className="text-3xl font-bold">My Rides</h1>
         </div>
          <Alert variant="destructive">
            <CircleAlert className="h-4 w-4" />
            <AlertTitle>Error Loading Rides</AlertTitle>
            <AlertDescription>You must be logged in to view your rides.</AlertDescription>
          </Alert>
       </div>
    )
  }

  const placeholdersNeeded = Math.max(0, 2 - userRides.length);

  return (
    <div className="space-y-8">
      <div className="flex items-center justify-between">
        <div className="hidden md:block">
            <h1 className="text-3xl font-bold">My Rides</h1>
            <p className="text-muted-foreground">
                Manage your rides and keep them in top shape.
            </p>
        </div>
        <Button asChild className="w-full md:w-auto">
          <Link href="/garage/rides/add">
            <Plus className="w-4 h-4 mr-2" />
            Add Ride
          </Link>
        </Button>
      </div>

      <div className="grid md:grid-cols-2 gap-6">
        {userRides.map((currentRide) => {
          const summary = summaries[currentRide.id] || { maintenanceCount: 0, customizationCount: 0, urgentTodoCount: 0};
          const imageHint = placeholderImages.find(p => p.imageUrl === currentRide.photoURL)?.imageHint || 'motorcycle custom';

          return (
            <Card key={currentRide.id} className="h-full flex flex-col">
              <Link href={`/garage/rides/${currentRide.id}`} className="flex-grow">
                  <CardHeader>
                    <CardTitle>{currentRide.name}</CardTitle>
                    <CardDescription>
                      {currentRide.brand} {currentRide.model} ({currentRide.year}) - Odo: {currentRide.odometer.toLocaleString()} km
                    </CardDescription>
                  </CardHeader>
                  <CardContent>
                    <div className="relative aspect-video rounded-lg overflow-hidden">
                      <Image src={currentRide.photoURL} alt={currentRide.name} fill className="object-cover" data-ai-hint={imageHint} />
                    </div>
                  </CardContent>
              </Link>
              <CardFooter className="flex-col items-start gap-4">
                  <Separator />
                  <div className="flex justify-around w-full text-xs text-muted-foreground">
                      <Link href={`/garage/rides/${currentRide.id}/maintenance`} className="flex items-center gap-2 hover:text-primary">
                          <Wrench className="w-4 h-4" />
                          <span>{summary.maintenanceCount || 0} Maintenance</span>
                      </Link>
                      <Link href={`/garage/rides/${currentRide.id}/customizations`} className="flex items-center gap-2 hover:text-primary">
                          <Settings className="w-4 h-4" />
                          <span>{summary.customizationCount || 0} Customizations</span>
                      </Link>
                      <Link href={`/garage/corner/tasks?rideId=${currentRide.id}`} className={`flex items-center gap-2 ${summary.urgentTodoCount > 0 ? 'text-destructive hover:text-destructive/80' : 'hover:text-primary'}`}>
                          <CircleAlert className="w-4 h-4" />
                          <span>{summary.urgentTodoCount || 0} Urgent Tasks</span>
                      </Link>
                  </div>
              </CardFooter>
            </Card>
          )
        })}
        
        {Array.from({ length: placeholdersNeeded }).map((_, index) => (
            <AddRideCard key={`placeholder-${index}`} ownerId={currentUser.uid} />
        ))}
      </div>
    </div>
  )
}
