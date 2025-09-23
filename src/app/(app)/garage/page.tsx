'use client';

import { Card, CardContent, CardDescription, CardHeader, CardTitle, CardFooter } from "@/components/ui/card"
import { bikes as initialBikes, maintenanceItems, todos, customizations, workshops } from "@/lib/data"
import Image from "next/image"
import { useState } from "react";
import AddBikeDialog from "@/components/garage/add-bike-dialog";
import type { Bike } from "@/lib/types";
import Link from "next/link";
import { Separator } from "@/components/ui/separator";
import { Settings, Wrench, CircleAlert, HardHat } from "lucide-react";

export default function GaragePage() {
  const [bikes, setBikes] = useState<Bike[]>(initialBikes);

  const handleAddBike = (newBike: Omit<Bike, 'id' | 'ownerId'>) => {
    const newBikeWithId: Bike = {
      ...newBike,
      id: `bike-${Date.now()}`,
      ownerId: 'user-1',
    };
    setBikes(prevBikes => [...prevBikes, newBikeWithId]);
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
                    <Link href={`/garage/${currentBike.id}`} className="flex items-center gap-2 hover:text-primary">
                        <Wrench className="w-4 h-4" />
                        <span>{bikeMaintenance.length} Maintenance Items</span>
                    </Link>
                    <Link href={`/garage/${currentBike.id}`} className="flex items-center gap-2 hover:text-primary">
                        <Settings className="w-4 h-4" />
                        <span>{bikeCustomizations.length} Customizations</span>
                    </Link>
                    <Link href={`/garage/${currentBike.id}`} className={`flex items-center gap-2 ${bikeTodos.length > 0 ? 'text-destructive hover:text-destructive/80' : 'hover:text-primary'}`}>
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
