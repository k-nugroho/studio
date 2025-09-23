'use client';

import { notFound, useRouter } from 'next/navigation';
import { useState } from 'react';
import { bikes } from '@/lib/data';
import type { Bike } from '@/lib/types';
import Image from 'next/image';
import { Button } from '@/components/ui/button';
import { ArrowLeft } from 'lucide-react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';

export default function BikeGalleryPage({ params }: { params: { id: string } }) {
  const bikeId = params.id;
  const initialBike = bikes.find(b => b.id === bikeId);
  const router = useRouter();

  const [bike] = useState<Bike | undefined>(initialBike);

  if (!bike) {
    notFound();
  }

  const galleryImages = bike.gallery?.length ? bike.gallery : [bike.photoURL];

  return (
    <div className="space-y-8">
      <div className="flex items-center gap-4">
        <Button variant="outline" size="icon" onClick={() => router.back()}>
          <ArrowLeft />
        </Button>
        <div>
            <h1 className="text-2xl font-bold">Photo Gallery</h1>
            <p className="text-muted-foreground">{bike.brand} {bike.model}</p>
        </div>
      </div>
      <Card>
        <CardHeader>
          <CardTitle>Gallery</CardTitle>
          <CardDescription>
            A collection of photos of your {bike.brand} {bike.model}.
          </CardDescription>
        </CardHeader>
        <CardContent>
          {galleryImages.length > 0 ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
              {galleryImages.map((url, index) => (
                <div key={index} className="relative aspect-square rounded-lg overflow-hidden group">
                  <Image
                    src={url}
                    alt={`${bike.brand} ${bike.model} gallery image ${index + 1}`}
                    fill
                    className="object-cover transition-transform duration-300 group-hover:scale-105"
                    data-ai-hint="motorcycle custom"
                  />
                </div>
              ))}
            </div>
          ) : (
            <p className="text-muted-foreground">No images in the gallery for this bike yet.</p>
          )}
        </CardContent>
      </Card>
    </div>
  );
}

    