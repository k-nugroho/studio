
'use client';

import { Card, CardContent, CardDescription, CardHeader, CardTitle, CardFooter } from "@/components/ui/card"
import { workshops, maintenanceItems, todos, customizations } from "@/lib/data"
import Image from "next/image"
import { useState, useEffect } from "react";
import AddBikeDialog from "@/components/garage/add-bike-dialog";
import type { Bike } from "@/lib/types";
import Link from "next/link";
import { Separator } from "@/components/ui/separator";
import { Settings, Wrench, CircleAlert, HardHat, Loader2 } from "lucide-react";
import { db } from "@/lib/firebase";
import { collection, onSnapshot, addDoc } from "firebase/firestore";
import { useToast } from "@/hooks/use-toast";

// This is now the Client Component
export default function GarageClient({ initialBikes }: { initialBikes: Bike[] }) {
  const [bikes, setBikes] = useState<Bike[]>(initialBikes);
  const { toast } = useToast();

  // Use useEffect for real-time updates, but the initial load is fast
  useEffect(() => {
    try {
        const unsub = onSnapshot(collection(db, "bikes"), (snapshot) => {
          const bikesData = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Bike));
          setBikes(bikesData);
        }, (error) => {
          console.warn("Firestore snapshot error, using initial server data.", error);
          // If live updates fail, we still have the server-rendered data
          setBikes(initialBikes);
        });
        return () => unsub();
    } catch (e) {
        console.warn("Could not connect to Firestore for live updates.");
        setBikes(initialBikes);
    }
  }, [initialBikes]);

  const handleAddBike = async (newBike: Omit<Bike, 'id' | 'ownerId'>) => {
    try {
      const docRef = await addDoc(collection(db, "bikes"), {
        ...newBike,
        ownerId: 'user-1', // Replace with actual user ID in a real app
        createdAt: new Date().toISOString(),
      });
       // Optimistically update the UI
      setBikes(prevBikes => [...prevBikes, { ...newBike, id: docRef.id, ownerId: 'user-1' }]);
      toast({
        title: "Bike Added",
        description: `${newBike.brand} ${newBike.model} has been added to your garage.`,
      });
    } catch (error) {
      console.error("Error adding bike: ", error);
      toast({
        variant: "destructive",
        title: "Error",
        description: "Could not add your bike. Please try again.",
      });
    }
  };

  return (
    <div className="space-y-8">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold">My Garage</h1>
          <p className="text-muted-foreground">
            Manage your bikes and keep them in top shape.
          </p>
        </div>
        <AddBikeDialog onAddBike={handleAddBike} />
      </div>

      <div className="grid md:grid-cols-2 lg:grid-cols-1 xl:grid-cols-2 gap-6">
        {bikes.map((currentBike) => {
          const bikeCustomizations = customizations.filter(c => c.bikeId === currentBike.id);
          const bikeMaintenance = maintenanceItems.filter(m => m.bikeId === currentBike.id);
          const bikeTodos = todos.filter(t => t.bikeId === currentBike.id && t.isUrgent && !t.isDone);

          return (
          <Card key={currentBike.id} className="h-full flex flex-col">
            <Link href={`/garage/${currentBike.id}`} className="flex-grow">
                <CardHeader>
                  <CardTitle>{currentBike.brand} {currentBike.model} ({currentBike.year})</CardTitle>
                  <CardDescription>
                    Odometer: {currentBike.odometer.toLocaleString()} km
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="relative aspect-video rounded-lg overflow-hidden">
                    <Image src={currentBike.photoURL} alt={`${currentBike.brand} ${currentBike.model}`} fill className="object-cover" data-ai-hint="motorcycle custom" />
                  </div>
                </CardContent>
            </Link>
            <CardFooter className="flex-col items-start gap-4">
                <Separator />
                <div className="flex justify-around w-full text-xs text-muted-foreground">
                    <Link href={`/garage/${currentBike.id}/maintenance`} className="flex items-center gap-2 hover:text-primary">
                        <Wrench className="w-4 h-4" />
                        <span>{bikeMaintenance.length} Maintenance Items</span>
                    </Link>
                    <Link href={`/garage/${currentBike.id}/customizations`} className="flex items-center gap-2 hover:text-primary">
                        <Settings className="w-4 h-4" />
                        <span>{bikeCustomizations.length} Customizations</span>
                    </Link>
                    <Link href={`/garage/${currentBike.id}/todos`} className={`flex items-center gap-2 ${bikeTodos.length > 0 ? 'text-destructive hover:text-destructive/80' : 'hover:text-primary'}`}>
                        <CircleAlert className="w-4 h-4" />
                        <span>{bikeTodos.length} Urgent Todos</span>
                    </Link>
                </div>
            </CardFooter>
          </Card>
        )})}
         <Card className="h-full flex flex-col">
            <Link href="/garage/workshops" className="flex-grow">
                <CardHeader>
                  <CardTitle>Favorite Workshops</CardTitle>
                  <CardDescription>
                    Your trusted list of mechanics and service centers.
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="relative aspect-video rounded-lg overflow-hidden bg-muted flex items-center justify-center">
                    <HardHat className="w-20 h-20 text-muted-foreground" />
                  </div>
                </CardContent>
            </Link>
            <CardFooter className="flex-col items-start gap-4">
                <Separator />
                <div className="flex justify-start w-full text-xs text-muted-foreground">
                    <span className="flex items-center gap-2">
                        <HardHat className="w-4 h-4" />
                        <span>{workshops.length} Workshops Saved</span>
                    </span>
                </div>
            </CardFooter>
          </Card>
      </div>
    </div>
  )
}
