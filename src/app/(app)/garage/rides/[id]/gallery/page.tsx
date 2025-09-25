
'use client';

import { notFound, useRouter } from 'next/navigation';
import React, { useState, useEffect } from 'react';
import type { Ride } from '@/lib/types';
import Image from 'next/image';
import { Button } from '@/components/ui/button';
import { ArrowLeft, Loader2 } from 'lucide-react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { placeholderImages } from '@/lib/placeholder-images';
import { db } from '@/lib/firebase';
import { doc, getDoc } from 'firebase/firestore';

function RideGalleryClient({ rideId }: { rideId: string }) {
  const router = useRouter();
  const [ride, setRide] = useState<Ride | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
      const fetchRide = async () => {
          const docRef = doc(db, 'rides', rideId);
          const docSnap = await getDoc(docRef);
          if (docSnap.exists()) {
              setRide({ id: docSnap.id, ...docSnap.data() } as Ride);
          }
          setIsLoading(false);
      }
      fetchRide();
  }, [rideId]);

  if (isLoading) {
      return <div className="flex justify-center items-center h-64"><Loader2 className="w-8 h-8 animate-spin" /></div>;
  }
  
  if (!ride) {
    notFound();
  }

  const galleryImages = ride.gallery?.length ? ride.gallery : [ride.photoURL];

  return (
    <div className="space-y-8">
      <div className="flex items-center gap-4">
        <Button variant="outline" size="icon" onClick={() => router.back()}>
          <ArrowLeft />
        </Button>
        <div>
            <h1 className="text-2xl font-bold">Photo Gallery</h1>
            <p className="text-muted-foreground">{ride.brand} {ride.model}</p>
        </div>
      </div>
      <Card>
        <CardHeader>
          <CardTitle>Gallery</CardTitle>
          <CardDescription>
            A collection of photos of your {ride.brand} {ride.model}.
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
                    alt={`${ride.brand} ${ride.model} gallery image ${index + 1}`}
                    fill
                    className="object-cover transition-transform duration-300 group-hover:scale-105"
                    data-ai-hint={imageHint}
                  />
                </div>
              )})}
            </div>
          ) : (
            <p className="text-muted-foreground">No images in the gallery for this ride yet.</p>
          )}
        </CardContent>
      </Card>
    </div>
  );
}

export default function RideGalleryPage({ params }: { params: { id: string } }) {
    const resolvedParams = React.use(params);
    const rideId = resolvedParams.id;
    return <RideGalleryClient rideId={rideId} />;
}
