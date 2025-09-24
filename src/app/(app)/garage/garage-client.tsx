
'use client';

import { Card, CardContent, CardDescription, CardHeader, CardTitle, CardFooter } from "@/components/ui/card"
import { workshops, maintenanceItems, todos, customizations, vehicles as initialVehiclesData } from "@/lib/data"
import Image from "next/image"
import { useState, useEffect } from "react";
import AddVehicleDialog from "@/components/garage/add-vehicle-dialog";
import type { Vehicle, User } from "@/lib/types";
import Link from "next/link";
import { Separator } from "@/components/ui/separator";
import { Settings, Wrench, CircleAlert, Loader2, Plus, Bike } from "lucide-react";
import { db } from "@/lib/firebase";
import { collection, onSnapshot, addDoc } from "firebase/firestore";
import { useToast } from "@/hooks/use-toast";
import { placeholderImages } from "@/lib/placeholder-images";
import { Button } from "@/components/ui/button";

export default function GarageClient({ initialVehicles, currentUser }: { initialVehicles: Vehicle[], currentUser: User }) {
  const [vehicles, setVehicles] = useState<Vehicle[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const { toast } = useToast();

  useEffect(() => {
    if (currentUser) {
      setVehicles(initialVehicles.filter(v => v.ownerId === currentUser.uid));
      setIsLoading(false);
    }
  }, [initialVehicles, currentUser]);


  const handleAddVehicle = async (newVehicle: Omit<Vehicle, 'id' | 'ownerId'>) => {
    const vehicleWithMeta = {
      ...newVehicle,
      ownerId: currentUser.uid,
      createdAt: new Date().toISOString()
    };

    const tempId = `temp-${Date.now()}`;
    const optimisticVehicle = { ...vehicleWithMeta, id: tempId };
    setVehicles(prev => [...prev, optimisticVehicle]);
    
    try {
      if (db) {
        // In a real app, we would use the initialVehicles passed down from the server
        // but for this mock, we modify a global-like object.
        const docRef = await addDoc(collection(db, "vehicles"), vehicleWithMeta);
        initialVehiclesData.unshift({ ...vehicleWithMeta, id: docRef.id });
        setVehicles(prev => prev.map(v => v.id === tempId ? { ...vehicleWithMeta, id: docRef.id } : v));
      } else {
        initialVehiclesData.unshift({ ...vehicleWithMeta, id: tempId });
        console.log("Running in fallback mode. Vehicle added to local state.");
      }

      toast({
        title: "Vehicle Added",
        description: `${newVehicle.brand} ${newVehicle.model} has been added.`,
      });
    } catch (error) {
      console.error("Error adding vehicle: ", error);
      setVehicles(prev => prev.filter(v => v.id !== tempId));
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
        <div className="hidden md:block">
            <h1 className="text-3xl font-bold">My Vehicles</h1>
            <p className="text-muted-foreground">
                Manage your vehicles and keep them in top shape.
            </p>
        </div>
        <AddVehicleDialog onAddVehicle={handleAddVehicle}>
          <Button className="w-full md:w-auto">
            <Plus className="w-4 h-4 mr-2" />
            Add Vehicle
          </Button>
        </AddVehicleDialog>
      </div>

      {isLoading ? (
        <div className="flex justify-center items-center h-64">
          <Loader2 className="w-8 h-8 animate-spin text-primary" />
        </div>
      ) : (
        <div className="grid md:grid-cols-2 lg:grid-cols-1 xl:grid-cols-2 gap-6">
          {vehicles.length > 0 ? vehicles.map((currentVehicle) => {
            const vehicleCustomizations = customizations.filter(c => c.vehicleId === currentVehicle.id);
            const vehicleMaintenance = maintenanceItems.filter(m => m.vehicleId === currentVehicle.id);
            const vehicleTodos = todos.filter(t => t.vehicleId === currentVehicle.id && t.isUrgent && !t.isDone);
            const imageHint = placeholderImages.find(p => p.imageUrl === currentVehicle.photoURL)?.imageHint || 'motorcycle custom';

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
                      <Image src={currentVehicle.photoURL} alt={`${currentVehicle.brand} ${currentVehicle.model}`} fill className="object-cover" data-ai-hint={imageHint} />
                    </div>
                  </CardContent>
              </Link>
              <CardFooter className="flex-col items-start gap-4">
                  <Separator />
                  <div className="flex justify-around w-full text-xs text-muted-foreground">
                      <Link href={`/garage/${currentVehicle.id}/maintenance`} className="flex items-center gap-2 hover:text-primary">
                          <Wrench className="w-4 h-4" />
                          <span>{vehicleMaintenance.length} Maintenance</span>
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
          )}) : (
              <div className="text-center py-12 border-2 border-dashed rounded-lg md:col-span-2 lg:col-span-1 xl:col-span-2">
                  <Bike className="w-12 h-12 mx-auto text-muted-foreground mb-4" />
                  <h3 className="text-lg font-semibold">No Vehicles Yet</h3>
                  <p className="text-muted-foreground mb-4">Add your first vehicle to get started.</p>
                  <AddVehicleDialog onAddVehicle={handleAddVehicle}>
                      <Button>
                          <Plus className="w-4 h-4 mr-2" />
                          Add Vehicle
                      </Button>
                  </AddVehicleDialog>
              </div>
          )}
        </div>
      )}
    </div>
  )
}
