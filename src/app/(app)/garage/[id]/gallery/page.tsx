

'use client';

import { notFound, useRouter } from 'next/navigation';
import React, { useState } from 'react';
import { vehicles } from '@/lib/data';
import type { Vehicle } from '@/lib/types';
import Image from 'next/image';
import { Button } from '@/components/ui/button';
import { ArrowLeft } from 'lucide-react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { placeholderImages } from '@/lib/placeholder-images';

function VehicleGalleryClient({ vehicleId }: { vehicleId: string }) {
  const initialVehicle = vehicles.find(b => b.id === vehicleId);
  const router = useRouter();

  const [vehicle] = useState<Vehicle | undefined>(initialVehicle);

  if (!vehicle) {
    notFound();
  }

  const galleryImages = vehicle.gallery?.length ? vehicle.gallery : [vehicle.photoURL];

  return (
    <div className="space-y-8">
      <div className="flex items-center gap-4">
        <Button variant="outline" size="icon" onClick={() => router.back()}>
          <ArrowLeft />
        </Button>
        <div>
            <h1 className="text-2xl font-bold">Photo Gallery</h1>
            <p className="text-muted-foreground">{vehicle.brand} {vehicle.model}</p>
        </div>
      </div>
      <Card>
        <CardHeader>
          <CardTitle>Gallery</CardTitle>
          <CardDescription>
            A collection of photos of your {vehicle.brand} {vehicle.model}.
          </CardDescription>
        </CardHeader>
        <CardContent>
          {galleryImages.length > 0 ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
              {galleryImages.map((url, index) => {
                 const imageHint = placeholderImages.find(p => p.imageUrl === url)?.imageHint || 'motorcycle custom';
                return (
                <div key={index} className="relative aspect-square rounded-lg overflow-hidden group">
                  <Image
                    src={url}
                    alt={`${vehicle.brand} ${vehicle.model} gallery image ${index + 1}`}
                    fill
                    className="object-cover transition-transform duration-300 group-hover:scale-105"
                    data-ai-hint={imageHint}
                  />
                </div>
              )})}
            </div>
          ) : (
            <p className="text-muted-foreground">No images in the gallery for this vehicle yet.</p>
          )}
        </CardContent>
      </Card>
    </div>
  );
}

export default function VehicleGalleryPage({ params }: { params: { id: string } }) {
    const resolvedParams = React.use(params);
    const vehicleId = resolvedParams.id;
    return <VehicleGalleryClient vehicleId={vehicleId} />;
}
