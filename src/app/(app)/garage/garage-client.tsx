

'use client';

import { Card, CardContent, CardDescription, CardHeader, CardTitle, CardFooter } from "@/components/ui/card"
import { workshops, maintenanceItems, todos, customizations } from "@/lib/data"
import Image from "next/image"
import { useState, useEffect } from "react";
import AddVehicleDialog from "@/components/garage/add-vehicle-dialog";
import type { Vehicle } from "@/lib/types";
import Link from "next/link";
import { Separator } from "@/components/ui/separator";
import { Settings, Wrench, CircleAlert, HardHat, Loader2 } from "lucide-react";
import { db } from "@/lib/firebase";
import { collection, onSnapshot, addDoc } from "firebase/firestore";
import { useToast } from "@/hooks/use-toast";

// This is now the Client Component
export default function GarageClient({ initialVehicles }: { initialVehicles: Vehicle[] }) {
  const [vehicles, setVehicles] = useState<Vehicle[]>(initialVehicles);
  const { toast } = useToast();

  // Use useEffect for real-time updates, but the initial load is fast
  useEffect(() => {
    try {
        const unsub = onSnapshot(collection(db, "vehicles"), (snapshot) => {
          const vehiclesData = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Vehicle));
          setVehicles(vehiclesData);
        }, (error) => {
          console.warn("Firestore snapshot error, using initial server data.", error);
          // If live updates fail, we still have the server-rendered data
          setVehicles(initialVehicles);
        });
        return () => unsub();
    } catch (e) {
        console.warn("Could not connect to Firestore for live updates.");
        setVehicles(initialVehicles);
    }
  }, [initialVehicles]);

  const handleAddVehicle = async (newVehicle: Omit<Vehicle, 'id' | 'ownerId'>) => {
    try {
      const docRef = await addDoc(collection(db, "vehicles"), {
        ...newVehicle,
        ownerId: 'user-1', // Replace with actual user ID in a real app
        createdAt: new Date().toISOString(),
      });
       // Optimistically update the UI
      setVehicles(prevVehicles => [...prevVehicles, { ...newVehicle, id: docRef.id, ownerId: 'user-1' }]);
      toast({
        title: "Vehicle Added",
        description: `${newVehicle.brand} ${newVehicle.model} has been added to your garage.`,
      });
    } catch (error) {
      console.error("Error adding vehicle: ", error);
      toast({
        variant: "destructive",
        title: "Error",
        description: "Could not add your vehicle. Please try again.",
      });
    }
  };

  return (
    <div className="space-y-8">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold">My Garage</h1>
          <p className="text-muted-foreground">
            Manage your vehicles and keep them in top shape.
          </p>
        </div>
        <AddVehicleDialog onAddVehicle={handleAddVehicle} />
      </div>

      <div className="grid md:grid-cols-2 lg:grid-cols-1 xl:grid-cols-2 gap-6">
        {vehicles.map((currentVehicle) => {
          const vehicleCustomizations = customizations.filter(c => c.vehicleId === currentVehicle.id);
          const vehicleMaintenance = maintenanceItems.filter(m => m.vehicleId === currentVehicle.id);
          const vehicleTodos = todos.filter(t => t.vehicleId === currentVehicle.id && t.isUrgent && !t.isDone);

          return (
          <Card key={currentVehicle.id} className="h-full flex flex-col">
            <Link href={`/garage/${currentVehicle.id}`} className="flex-grow">
                <CardHeader>
                  <CardTitle>{currentVehicle.brand} {currentVehicle.model} ({currentVehicle.year})</CardTitle>
                  <CardDescription>
                    Odometer: {currentVehicle.odometer.toLocaleString()} km
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="relative aspect-video rounded-lg overflow-hidden">
                    <Image src={currentVehicle.photoURL} alt={`${currentVehicle.brand} ${currentVehicle.model}`} fill className="object-cover" data-ai-hint="motorcycle custom" />
                  </div>
                </CardContent>
            </Link>
            <CardFooter className="flex-col items-start gap-4">
                <Separator />
                <div className="flex justify-around w-full text-xs text-muted-foreground">
                    <Link href={`/garage/${currentVehicle.id}/maintenance`} className="flex items-center gap-2 hover:text-primary">
                        <Wrench className="w-4 h-4" />
                        <span>{vehicleMaintenance.length} Maintenance Items</span>
                    </Link>
                    <Link href={`/garage/${currentVehicle.id}/customizations`} className="flex items-center gap-2 hover:text-primary">
                        <Settings className="w-4 h-4" />
                        <span>{vehicleCustomizations.length} Customizations</span>
                    </Link>
                    <Link href={`/garage/${currentVehicle.id}/todos`} className={`flex items-center gap-2 ${vehicleTodos.length > 0 ? 'text-destructive hover:text-destructive/80' : 'hover:text-primary'}`}>
                        <CircleAlert className="w-4 h-4" />
                        <span>{vehicleTodos.length} Urgent Todos</span>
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
