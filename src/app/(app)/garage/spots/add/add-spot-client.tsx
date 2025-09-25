
'use client';

import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { useRouter } from 'next/navigation';
import { Button } from '@/components/ui/button';
import { ArrowLeft, Plus, Trash2, Star, ThumbsDown, Loader2, Upload } from 'lucide-react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { useToast } from '@/hooks/use-toast';
import Link from 'next/link';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import React, { useState } from 'react';
import AutocompleteInput from '@/components/plan/autocomplete-input';
import { getGeocode, getLatLng } from "use-places-autocomplete";
import { useAuth } from '@/hooks/use-auth.tsx';
import { db, storage } from '@/lib/firebase';
import { addDoc, collection, serverTimestamp, updateDoc, arrayUnion } from 'firebase/firestore';
import { ref, uploadString, getDownloadURL } from 'firebase/storage';
import Image from 'next/image';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import dynamic from 'next/dynamic';

const ImageCropper = dynamic(() => import('@/components/image-cropper'), {
  ssr: false,
  loading: () => <div className="flex justify-center items-center h-48"><Loader2 className="w-8 h-8 animate-spin text-primary" /></div>
});


const formSchema = z.object({
  name: z.string().min(3, 'Spot name must be at least 3 characters.'),
  category: z.enum(['cafe', 'scenic', 'workshop', 'gas', 'mosque', 'other']),
  address: z.string().min(10, 'Address must be at least 10 characters.'),
  notes: z.string().optional(), // About
  operatingHours: z.string().optional(),
  phone: z.string().optional(),
  whatsapp: z.string().optional(),
  gmapsUrl: z.string().url().optional().or(z.literal('')),
  referenceUrl: z.string().url().optional().or(z.literal('')),
  rating: z.enum(['favorite', 'avoid']).optional(),
});

export default function AddSpotClient() {
  const router = useRouter();
  const { toast } = useToast();
  const { user, setUser } = useAuth();
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [imagePreview, setImagePreview] = useState<string | null>(null);
  const [croppedImage, setCroppedImage] = useState<string | null>(null);
  const [openCropDialog, setOpenCropDialog] = useState(false);
  const [latLng, setLatLng] = useState<{ lat: number, lng: number } | null>(null);

  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
        name: '',
        category: 'cafe',
        address: '',
    },
  });
  
  const handleAddressSelect = async (address: string) => {
    form.setValue('address', address);
    try {
      const results = await getGeocode({ address });
      const { lat, lng } = await getLatLng(results[0]);
      setLatLng({ lat, lng });
    } catch (error) {
      console.error("Error geocoding address: ", error);
      setLatLng(null);
    }
  };

  const handleCrop = (imageDataUrl: string) => {
    setCroppedImage(imageDataUrl);
    setImagePreview(imageDataUrl);
    setOpenCropDialog(false);
  };

  async function onSubmit(values: z.infer<typeof formSchema>) {
    if (!user) {
        toast({ variant: 'destructive', title: 'Error', description: 'You must be logged in to add a spot.'});
        return;
    }
    if (!croppedImage) {
        toast({ variant: 'destructive', title: 'Image required', description: 'Please upload an image for the spot.' });
        return;
    }

    setIsSubmitting(true);
    
    try {
        const storageRef = ref(storage, `spots/${user.uid}/${Date.now()}`);
        await uploadString(storageRef, croppedImage, 'data_url');
        const photoURL = await getDownloadURL(storageRef);

        const newSpot = {
            ...values,
            photoURL: photoURL,
            geo: latLng,
            addedBy: user.uid,
            bookmarkedBy: [user.uid],
            createdAt: serverTimestamp(),
        };

        const docRef = await addDoc(collection(db, "favoriteSpots"), newSpot);

        // Also add to user's bookmarks
        if(user.bookmarkedSpots && setUser) {
            const userRef = doc(db, "users", user.uid);
            await updateDoc(userRef, {
                bookmarkedSpots: arrayUnion(docRef.id)
            });
            setUser({ ...user, bookmarkedSpots: [...(user.bookmarkedSpots || []), docRef.id] });
        }


        toast({ title: 'Spot Added & Bookmarked', description: 'Your new spot has been added to the community directory.' });
        router.push('/garage/spots');
    } catch (error) {
        console.error("Error saving spot: ", error);
        toast({ variant: 'destructive', title: 'Save Failed', description: 'Could not save the new spot.' });
    } finally {
        setIsSubmitting(false);
    }
  }

  return (
    <div className="space-y-8">
      <div className="flex items-center gap-4">
        <Button variant="outline" size="icon" asChild>
          <Link href="/garage/spots">
            <ArrowLeft />
          </Link>
        </Button>
        <div>
          <h1 className="text-2xl font-bold">Add New Spot</h1>
          <p className="text-muted-foreground">Add a new location to the community directory.</p>
        </div>
      </div>
      <Form {...form}>
        <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-8">
            <Card>
                <CardHeader>
                    <CardTitle>Spot Details</CardTitle>
                </CardHeader>
                <CardContent className="space-y-6">
                     <div className="flex flex-col items-center gap-4">
                        <div className="relative w-full aspect-video rounded-md bg-muted flex items-center justify-center overflow-hidden">
                            {imagePreview ? (
                                <Image src={imagePreview} alt="Spot preview" fill className="object-cover" />
                            ) : (
                                <span className="text-sm text-muted-foreground">Spot Image</span>
                            )}
                        </div>
                        <Dialog open={openCropDialog} onOpenChange={setOpenCropDialog}>
                            <DialogTrigger asChild>
                                <Button type="button" variant="outline"><Upload className="w-4 h-4 mr-2"/>Upload Image</Button>
                            </DialogTrigger>
                            <DialogContent>
                                <DialogHeader><DialogTitle>Upload & Crop Image</DialogTitle></DialogHeader>
                                <ImageCropper onCrop={handleCrop} aspect={16/9} />
                            </DialogContent>
                        </Dialog>
                    </div>

                    <FormField
                        control={form.control}
                        name="name"
                        render={({ field }) => (
                            <FormItem>
                                <FormLabel>Spot Name</FormLabel>
                                <FormControl><Input placeholder="e.g., Kopi Klotok" {...field} /></FormControl>
                                <FormMessage />
                            </FormItem>
                        )}
                    />
                    <FormField
                        control={form.control}
                        name="address"
                        render={({ field }) => (
                            <FormItem>
                                <FormLabel>Address</FormLabel>
                                <FormControl>
                                    <AutocompleteInput defaultValue="" onSelect={handleAddressSelect} />
                                </FormControl>
                                <FormMessage />
                            </FormItem>
                        )}
                    />
                    <div className="grid md:grid-cols-2 gap-6">
                        <FormField
                            control={form.control}
                            name="category"
                            render={({ field }) => (
                                <FormItem>
                                <FormLabel>Category</FormLabel>
                                <Select onValueChange={field.onChange} defaultValue={field.value}>
                                    <FormControl><SelectTrigger><SelectValue placeholder="Select a category" /></SelectTrigger></FormControl>
                                    <SelectContent>
                                        <SelectItem value="cafe">Cafe</SelectItem>
                                        <SelectItem value="scenic">Scenic View</SelectItem>
                                        <SelectItem value="workshop">Workshop</SelectItem>
                                        <SelectItem value="gas">Gas Station</SelectItem>
                                        <SelectItem value="mosque">Mosque</SelectItem>
                                        <SelectItem value="other">Other</SelectItem>
                                    </SelectContent>
                                </Select>
                                <FormMessage />
                                </FormItem>
                            )}
                        />
                        <FormField
                            control={form.control}
                            name="operatingHours"
                            render={({ field }) => (
                                <FormItem>
                                    <FormLabel>Operating Hours</FormLabel>
                                    <FormControl><Input placeholder="e.g., 08:00 - 22:00" {...field} /></FormControl>
                                    <FormMessage />
                                </FormItem>
                            )}
                        />
                    </div>
                     <div className="grid md:grid-cols-2 gap-6">
                        <FormField
                            control={form.control}
                            name="phone"
                            render={({ field }) => (
                                <FormItem>
                                    <FormLabel>Phone Number</FormLabel>
                                    <FormControl><Input placeholder="e.g., 021-123456" {...field} /></FormControl>
                                    <FormMessage />
                                </FormItem>
                            )}
                        />
                        <FormField
                            control={form.control}
                            name="whatsapp"
                            render={({ field }) => (
                                <FormItem>
                                    <FormLabel>WhatsApp Number</FormLabel>
                                    <FormControl><Input placeholder="e.g., 628123456789" {...field} /></FormControl>
                                    <FormMessage />
                                </FormItem>
                            )}
                        />
                    </div>
                     <div className="grid md:grid-cols-2 gap-6">
                        <FormField
                            control={form.control}
                            name="gmapsUrl"
                            render={({ field }) => (
                                <FormItem>
                                    <FormLabel>Google Maps URL</FormLabel>
                                    <FormControl><Input placeholder="https://maps.app.goo.gl/..." {...field} /></FormControl>
                                    <FormMessage />
                                </FormItem>
                            )}
                        />
                        <FormField
                            control={form.control}
                            name="referenceUrl"
                            render={({ field }) => (
                                <FormItem>
                                    <FormLabel>Reference URL (TikTok, IG, etc.)</FormLabel>
                                    <FormControl><Input placeholder="https://www.instagram.com/p/..." {...field} /></FormControl>
                                    <FormMessage />
                                </FormItem>
                            )}
                        />
                    </div>
                     <FormField
                        control={form.control}
                        name="notes"
                        render={({ field }) => (
                            <FormItem>
                                <FormLabel>About / Notes</FormLabel>
                                <FormControl><Textarea placeholder="Why do you like this spot?" {...field} /></FormControl>
                                <FormMessage />
                            </FormItem>
                        )}
                    />
                    <FormField
                        control={form.control}
                        name="rating"
                        render={({ field }) => (
                            <FormItem className="space-y-3">
                                <FormLabel>Quick Tag</FormLabel>
                                <FormControl>
                                    <RadioGroup onValueChange={field.onChange} defaultValue={field.value} className="flex gap-4 pt-2">
                                        <FormItem className="flex items-center space-x-2 space-y-0">
                                            <FormControl><RadioGroupItem value="favorite" /></FormControl>
                                            <FormLabel className="font-normal flex items-center gap-1"><Star className="w-4 h-4 text-amber-400"/>Favorite</FormLabel>
                                        </FormItem>
                                        <FormItem className="flex items-center space-x-2 space-y-0">
                                            <FormControl><RadioGroupItem value="avoid" /></FormControl>
                                            <FormLabel className="font-normal flex items-center gap-1"><ThumbsDown className="w-4 h-4 text-destructive"/>Avoid</FormLabel>
                                        </FormItem>
                                    </RadioGroup>
                                </FormControl>
                                <FormMessage />
                            </FormItem>
                        )}
                    />
                </CardContent>
            </Card>
            
             <div className="flex justify-end gap-2">
                <Button type="button" variant="outline" onClick={() => router.back()}>Cancel</Button>
                <Button type="submit" disabled={isSubmitting}>
                    {isSubmitting && <Loader2 className="w-4 h-4 mr-2 animate-spin" />}
                    Save Spot
                </Button>
            </div>
        </form>
      </Form>
    </div>
  );
}
