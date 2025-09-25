
'use client';

import { notFound, useRouter } from 'next/navigation';
import React, { useState, useEffect } from 'react';
import type { Ride } from '@/lib/types';
import Image from 'next/image';
import { Button } from '@/components/ui/button';
import { ArrowLeft, Loader2, Upload, Trash2, Star, CheckCircle, Share } from 'lucide-react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { placeholderImages } from '@/lib/placeholder-images';
import { db, storage } from '@/lib/firebase';
import { doc, onSnapshot, updateDoc } from 'firebase/firestore';
import { useAuth } from '@/hooks/use-auth.tsx';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import dynamic from 'next/dynamic';
import { ref, uploadString, getDownloadURL, deleteObject } from 'firebase/storage';
import { useToast } from '@/hooks/use-toast';
import Link from 'next/link';

const ImageCropper = dynamic(() => import('@/components/image-cropper'), {
  ssr: false,
  loading: () => <div className="flex justify-center items-center h-48"><Loader2 className="w-8 h-8 animate-spin text-primary" /></div>
});


function RideGalleryClient({ rideId }: { rideId: string }) {
  const router = useRouter();
  const { user } = useAuth();
  const { toast } = useToast();
  const [ride, setRide] = useState<Ride | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isUploading, setIsUploading] = useState(false);
  const [openCropDialog, setOpenCropDialog] = useState(false);

  useEffect(() => {
    const unsub = onSnapshot(doc(db, 'rides', rideId), (docSnap) => {
      if (docSnap.exists()) {
        setRide({ id: docSnap.id, ...docSnap.data() } as Ride);
      }
      setIsLoading(false);
    });
    return () => unsub();
  }, [rideId]);
  
  const handleImageUpload = async (imageDataUrl: string) => {
    if (!user || !ride) return;
    setIsUploading(true);
    try {
      const storageRef = ref(storage, `user-content/${user.uid}/ride-photos/${ride.id}/${Date.now()}`);
      await uploadString(storageRef, imageDataUrl, 'data_url');
      const downloadURL = await getDownloadURL(storageRef);
      
      const newGallery = [...(ride.gallery || []), downloadURL];
      await updateDoc(doc(db, 'rides', ride.id), { gallery: newGallery });

      setOpenCropDialog(false);
      toast({ title: 'Image uploaded successfully' });
    } catch (error) {
      console.error("Error uploading image:", error);
      toast({ variant: 'destructive', title: 'Upload failed' });
    } finally {
      setIsUploading(false);
    }
  };

  const setAsPrimary = async (url: string) => {
      if (!ride) return;
      try {
          await updateDoc(doc(db, 'rides', ride.id), { photoURL: url });
          toast({ title: "Primary image updated" });
      } catch (error) {
          toast({ variant: 'destructive', title: "Failed to update primary image" });
      }
  }
  
  const handleDeleteImage = async (urlToDelete: string) => {
    if (!ride) return;
    if (ride.photoURL === urlToDelete) {
        toast({ variant: 'destructive', title: 'Cannot delete primary image', description: 'Set another image as primary first.' });
        return;
    }
    const newGallery = ride.gallery?.filter(url => url !== urlToDelete) || [];
    try {
        await updateDoc(doc(db, 'rides', ride.id), { gallery: newGallery });
        const imageRef = ref(storage, urlToDelete);
        await deleteObject(imageRef);
        toast({ title: 'Image deleted' });
    } catch(error) {
        console.error("Error deleting image:", error);
        toast({ variant: 'destructive', title: 'Deletion failed' });
    }
  }


  if (isLoading) {
      return <div className="flex justify-center items-center h-64"><Loader2 className="w-8 h-8 animate-spin" /></div>;
  }
  
  if (!ride) {
    notFound();
  }

  const galleryImages = ride.gallery || [];

  return (
    <div className="space-y-8">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-4">
            <Button variant="outline" size="icon" onClick={() => router.back()}>
                <ArrowLeft />
            </Button>
            <div>
                <h1 className="text-2xl font-bold">Photo Gallery</h1>
                <p className="text-muted-foreground">{ride.brand} {ride.model}</p>
            </div>
        </div>
         <Dialog open={openCropDialog} onOpenChange={setOpenCropDialog}>
            <DialogTrigger asChild>
                <Button>
                    <Upload className="w-4 h-4 mr-2" />
                    Add Photo
                </Button>
            </DialogTrigger>
            <DialogContent>
                <DialogHeader>
                    <DialogTitle>Upload & Crop Image</DialogTitle>
                </DialogHeader>
                <ImageCropper onCrop={handleImageUpload} isUploading={isUploading} aspect={1} />
            </DialogContent>
        </Dialog>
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
                 const isPrimary = ride.photoURL === url;
                 const shareUrl = `/social?image=${encodeURIComponent(url)}&rideId=${ride.id}`;
                return (
                <div key={index} className="relative aspect-square rounded-lg overflow-hidden group border-2 border-transparent">
                  <Image
                    src={url}
                    alt={`${ride.brand} ${ride.model} gallery image ${index + 1}`}
                    fill
                    className="object-cover transition-transform duration-300 group-hover:scale-105"
                    data-ai-hint={imageHint}
                  />
                   <div className="absolute inset-0 bg-black/60 opacity-0 group-hover:opacity-100 transition-opacity flex flex-col items-center justify-center gap-2 p-2">
                        {!isPrimary && <Button size="sm" onClick={() => setAsPrimary(url)}><Star className="w-4 h-4 mr-2" /> Set Primary</Button>}
                        <Button size="sm" variant="secondary" asChild><Link href={shareUrl}><Share className="w-4 h-4 mr-2"/> Share</Link></Button>
                        <Button size="sm" variant="destructive" onClick={() => handleDeleteImage(url)}><Trash2 className="w-4 h-4 mr-2"/> Delete</Button>
                   </div>
                   {isPrimary && (
                        <div className="absolute top-2 right-2 bg-primary text-primary-foreground rounded-full p-1 shadow-lg">
                            <CheckCircle className="w-5 h-5"/>
                        </div>
                    )}
                </div>
              )})}
            </div>
          ) : (
            <div className="text-center py-12 border-2 border-dashed rounded-lg">
                <p className="text-muted-foreground mb-4">No images in the gallery for this ride yet.</p>
                <Button onClick={() => setOpenCropDialog(true)}>
                    <Upload className="w-4 h-4 mr-2" />
                    Upload First Photo
                </Button>
            </div>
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
