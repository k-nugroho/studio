'use client';

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { bikes as initialBikes } from "@/lib/data"
import Image from "next/image"
import { useState } from "react";
import AddBikeDialog from "@/components/garage/add-bike-dialog";
import type { Bike } from "@/lib/types";
import Link from "next/link";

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

      <div className="grid md:grid-cols-2 gap-6">
        {bikes.map((currentBike) => (
          <Link href={`/garage/${currentBike.id}`} key={currentBike.id}>
            <Card className="h-full hover:border-primary transition-colors">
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
            </Card>
          </Link>
        ))}
      </div>
    </div>
  )
}
