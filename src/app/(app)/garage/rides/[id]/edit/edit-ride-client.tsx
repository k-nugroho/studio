
'use client';

import { useState, useEffect } from 'react';
import { useForm, useWatch } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Button } from '@/components/ui/button';
import {
  Form,
  FormControl,
  FormDescription,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from '@/components/ui/form';
import { Input } from '@/components/ui/input';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Calendar } from "@/components/ui/calendar"
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover"
import { CalendarIcon, ArrowLeft, Upload, Loader2, Trash2, CheckCircle, Star } from "lucide-react"
import { format } from "date-fns"
import { cn } from "@/lib/utils"
import type { Ride } from '@/lib/types';
import { notFound, useRouter } from 'next/navigation';
import { useToast } from '@/hooks/use-toast';
import Link from 'next/link';
import { storage, db } from '@/lib/firebase';
import { ref, uploadString, getDownloadURL, deleteObject } from 'firebase/storage';
import { doc, updateDoc, deleteDoc, collection, query, where, getDocs, writeBatch, arrayUnion, addDoc, serverTimestamp } from 'firebase/firestore';
import Image from 'next/image';
import { useAuth } from '@/hooks/use-auth.tsx';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import dynamic from 'next/dynamic';
import { DragDropContext, Droppable, Draggable, DropResult } from 'react-beautiful-dnd';
import { Switch } from '@/components/ui/switch';
import { Textarea } from '@/components/ui/textarea';

const ImageCropper = dynamic(() => import('@/components/image-cropper'), {
  ssr: false,
  loading: () => <div className="flex justify-center items-center h-48"><Loader2 className="w-8 h-8 animate-spin text-primary" /></div>
});


const formSchema = z.object({
  name: z.string().min(1, "Ride name is required"),
  brand: z.string().min(2, 'Brand is required'),
  model: z.string().min(1, 'Model is required'),
  year: z.coerce.number().min(1900).max(new Date().getFullYear() + 1),
  color: z.string().optional(),
  odometer: z.coerce.number().min(0),
  plate: z.string().min(3, "Plate number is required"),
  vin: z.string().optional(),
  engineNumber: z.string().optional(),
  fuelBrand: z.enum(['Pertamina', 'Shell', 'BP', 'Vivo', 'Other']),
  photoURL: z.string().url('A primary photo is required.').min(1, 'A primary photo is required.'),
  manufacturedDate: z.date().optional(),
  purchasedDate: z.date().optional(),
  engine: z.string().optional(),
  avgSpeed: z.coerce.number().optional(),
  fuelConsumption: z.coerce.number().optional(),
  gallery: z.array(z.string()).optional(),
  autoPostToFeed: z.boolean(),
  postCaption: z.string().optional(),
});

export default function EditRideClient({ ride }: { ride: Ride }) {
  const router = useRouter();
  const { toast } = useToast();
  const { user } = useAuth();

  const [isSaving, setIsSaving] = useState(false);
  const [openCropDialog, setOpenCropDialog] = useState(false);
  const [galleryImages, setGalleryImages] = useState<string[]>(ride.gallery || []);

  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      name: ride?.name || `${ride?.brand} ${ride?.model}`,
      brand: ride?.brand,
      model: ride?.model,
      year: ride?.year,
      color: ride?.color || '',
      odometer: ride?.odometer,
      plate: ride?.plate,
      vin: ride?.vin || '',
      engineNumber: ride?.engineNumber || '',
      fuelBrand: ride?.fuelBrand,
      photoURL: ride?.photoURL,
      manufacturedDate: ride?.manufacturedDate ? new Date(ride.manufacturedDate) : undefined,
      purchasedDate: ride?.purchasedDate ? new Date(ride.purchasedDate) : undefined,
      engine: ride?.specs?.engine || '',
      avgSpeed: ride?.specs?.avgSpeed || 0,
      fuelConsumption: ride?.specs?.fuelConsumption || 0,
      gallery: ride?.gallery || [],
      autoPostToFeed: false,
      postCaption: '',
    },
  });

  const autoPostToFeed = useWatch({ control: form.control, name: 'autoPostToFeed' });

  if (!ride) {
    notFound();
  }

  const handleImageUpload = async (imageDataUrl: string) => {
    if (!user) return;
    setIsSaving(true);
    try {
      const storageRef = ref(storage, `user-content/${user.uid}/ride-photos/${ride.id}/${Date.now()}`);
      await uploadString(storageRef, imageDataUrl, 'data_url');
      const downloadURL = await getDownloadURL(storageRef);
      
      const newGallery = [...galleryImages, downloadURL];
      setGalleryImages(newGallery);
      form.setValue('gallery', newGallery);
      if (!form.getValues('photoURL')) {
        form.setValue('photoURL', downloadURL);
      }

      setOpenCropDialog(false);
      toast({ title: 'Image uploaded successfully' });
    } catch (error) {
      console.error("Error uploading image:", error);
      toast({ variant: 'destructive', title: 'Upload failed' });
    } finally {
      setIsSaving(false);
    }
  };

  const setAsPrimary = (url: string) => {
    form.setValue('photoURL', url);
  }
  
  const handleDeleteImage = async (urlToDelete: string) => {
    if (form.getValues('photoURL') === urlToDelete) {
        toast({ variant: 'destructive', title: 'Cannot delete primary image', description: 'Set another image as primary first.' });
        return;
    }
    const newGallery = galleryImages.filter(url => url !== urlToDelete);
    setGalleryImages(newGallery);
    form.setValue('gallery', newGallery);
    try {
        const imageRef = ref(storage, urlToDelete);
        await deleteObject(imageRef);
        toast({ title: 'Image deleted' });
    } catch(error) {
        console.error("Error deleting image from storage:", error);
        // Re-add image to gallery if delete fails
        setGalleryImages(galleryImages);
        form.setValue('gallery', galleryImages);
        toast({ variant: 'destructive', title: 'Deletion failed from storage' });
    }
  }
  
  const onDragEnd = (result: DropResult) => {
    if (!result.destination) return;
    const items = Array.from(galleryImages);
    const [reorderedItem] = items.splice(result.source.index, 1);
    items.splice(result.destination.index, 0, reorderedItem);
    setGalleryImages(items);
    form.setValue('gallery', items);
  }

  async function onSubmit(values: z.infer<typeof formSchema>) {
    if (!user) {
        toast({ variant: "destructive", title: "Not Authenticated" });
        return;
    }
    setIsSaving(true);
    
    try {
        const rideRef = doc(db, 'rides', ride.id);
        const updatedRideData = {
          ...values,
          manufacturedDate: values.manufacturedDate?.toISOString(),
          purchasedDate: values.purchasedDate?.toISOString(),
          specs: {
            engine: values.engine || '',
            avgSpeed: values.avgSpeed || 0,
            fuelConsumption: values.fuelConsumption || 0,
          }
        };

        const { autoPostToFeed, postCaption, ...finalData } = updatedRideData;

        await updateDoc(rideRef, finalData);
        
        const time = serverTimestamp();

        // Check if primary photo changed and create a private milestone
        if (values.photoURL !== ride.photoURL) {
            await addDoc(collection(db, 'adventurePosts'), {
                author: { uid: user.uid, name: user.name, username: user.username, photoURL: user.photoURL },
                rideId: ride.id,
                title: "Refreshed Look",
                caption: `Gave ${values.name} a refreshed look with a new profile picture.`,
                type: 'milestone',
                privacy: 'private',
                mediaURL: values.photoURL,
                createdAt: time,
                lastActivityAt: time,
                likeCount: 0,
                commentCount: 0,
            });
        }
        

        if (autoPostToFeed && values.photoURL !== ride.photoURL) {
            const autoPostText = `Gave my ${values.name} a refreshed look! What do you think?`;
            const finalCaptionText = [autoPostText, postCaption].filter(Boolean).join('\n\n');

            await addDoc(collection(db, 'adventurePosts'), {
                author: { uid: user.uid, name: user.name, username: user.username, photoURL: user.photoURL },
                caption: finalCaptionText,
                type: 'photo',
                mediaURL: values.photoURL,
                rideId: ride.id,
                createdAt: time,
                lastActivityAt: time,
                likeCount: 0,
                commentCount: 0,
            });
            toast({ title: "Posted to Feed!", description: "Your ride's new look has been shared." });
        }


        toast({
          title: "Ride Updated",
          description: "Your ride's details have been saved.",
        });
        router.push(`/garage/rides/${ride.id}`);
    } catch (error) {
        console.error("Error updating ride:", error);
        toast({
            variant: "destructive",
            title: "Update Failed",
            description: "There was a problem saving your ride's details.",
        });
    } finally {
        setIsSaving(false);
    }
  }

  const handleDelete = async () => {
    router.push(`/garage/rides`);
    
    setTimeout(async () => {
      setIsSaving(true);
      try {
          const collectionsToDelete = ['maintenanceItems', 'tasks', 'customizations', 'adventurePosts'];
          const batch = writeBatch(db);

          for (const collectionName of collectionsToDelete) {
              const q = query(collection(db, collectionName), where("rideId", "==", ride.id));
              const snapshot = await getDocs(q);
              snapshot.forEach(doc => {
                  batch.delete(doc.ref);
              });
          }
          
          const rideRef = doc(db, 'rides', ride.id);
          batch.delete(rideRef);
          
          await batch.commit();

          toast({
              title: "Ride Deleted",
              description: "The ride and all its associated data have been removed.",
          });
      } catch (error) {
          console.error("Error deleting ride:", error);
          toast({
              variant: "destructive",
              title: "Deletion Failed",
              description: "Could not delete the ride. Please try again.",
          });
      } finally {
          setIsSaving(false);
      }
    }, 100);
  }


  return (
    <div className="space-y-8">
        <div className="flex items-center justify-between gap-4">
            <div className="flex items-center gap-4">
                 <Button variant="outline" size="icon" asChild>
                    <Link href={`/garage/rides/${ride.id}`}>
                        <ArrowLeft />
                    </Link>
                </Button>
                <h1 className="text-2xl font-bold">Edit {ride.name}</h1>
            </div>
             <AlertDialog>
                <AlertDialogTrigger asChild>
                    <Button variant="destructive" size="sm" disabled={isSaving}>
                        <Trash2 className="w-4 h-4 mr-2" />
                        Delete Ride
                    </Button>
                </AlertDialogTrigger>
                <AlertDialogContent>
                    <AlertDialogHeader>
                    <AlertDialogTitle>Are you absolutely sure?</AlertDialogTitle>
                    <AlertDialogDescription>
                        This action cannot be undone. This will permanently delete this
                        ride and all its associated data (maintenance logs, tasks, parts, story posts, etc.).
                    </AlertDialogDescription>
                    </AlertDialogHeader>
                    <AlertDialogFooter>
                    <AlertDialogCancel>Cancel</AlertDialogCancel>
                    <AlertDialogAction onClick={handleDelete}>Delete</AlertDialogAction>
                    </AlertDialogFooter>
                </AlertDialogContent>
            </AlertDialog>
        </div>
        <Card>
            <CardHeader>
            <CardTitle>Edit Ride Details</CardTitle>
            <CardDescription>
                Update the information for your ride below.
            </CardDescription>
            </CardHeader>
            <CardContent>
                <Form {...form}>
                <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-8">
                    <Card>
                        <CardHeader>
                            <CardTitle>Image Gallery</CardTitle>
                            <CardDescription>Add, remove, and reorder images for your ride. Select one as the primary photo.</CardDescription>
                        </CardHeader>
                        <CardContent>
                           <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
                            <DragDropContext onDragEnd={onDragEnd}>
                                <Droppable droppableId="gallery" direction="horizontal" isDropDisabled={false} isCombineEnabled={true}>
                                    {(provided) => (
                                        <div ref={provided.innerRef} {...provided.droppableProps} className="contents">
                                            {galleryImages.map((url, index) => (
                                                <Draggable key={url} draggableId={url} index={index}>
                                                   {(provided) => (
                                                        <div ref={provided.innerRef} {...provided.draggableProps} {...provided.dragHandleProps} className="relative aspect-square group">
                                                           <Image src={url} alt={`Ride image ${index + 1}`} fill className="object-cover rounded-md" />
                                                            <div className="absolute inset-0 bg-black/50 opacity-0 group-hover:opacity-100 transition-opacity flex flex-col items-center justify-center gap-1 p-1">
                                                                <Button size="sm" variant="destructive" onClick={() => handleDeleteImage(url)}><Trash2 className="w-4 h-4"/></Button>
                                                                <Button size="sm" onClick={() => setAsPrimary(url)}><Star className="w-4 h-4"/></Button>
                                                            </div>
                                                            {form.getValues('photoURL') === url && (
                                                                <div className="absolute top-1 right-1 bg-primary text-primary-foreground rounded-full p-1">
                                                                    <CheckCircle className="w-4 h-4"/>
                                                                </div>
                                                            )}
                                                        </div>
                                                   )}
                                                </Draggable>
                                            ))}
                                            {provided.placeholder}
                                        </div>
                                    )}
                                </Droppable>
                            </DragDropContext>
                             <Dialog open={openCropDialog} onOpenChange={setOpenCropDialog}>
                                <DialogTrigger asChild>
                                    <button type="button" className="aspect-square bg-muted rounded-md flex flex-col items-center justify-center text-muted-foreground hover:bg-muted/90 transition-colors">
                                        <Upload className="w-8 h-8" />
                                        <span className="text-xs mt-1">Add Image</span>
                                    </button>
                                </DialogTrigger>
                                <DialogContent>
                                    <DialogHeader>
                                        <DialogTitle>Upload & Crop Image</DialogTitle>
                                    </DialogHeader>
                                    <ImageCropper onCrop={handleImageUpload} isUploading={isSaving} aspect={1} />
                                </DialogContent>
                            </Dialog>
                           </div>
                        </CardContent>
                    </Card>

                    <div className="grid md:grid-cols-2 gap-8">
                        <div className="space-y-4">
                            <FormField
                            control={form.control}
                            name="name"
                            render={({ field }) => (
                                <FormItem>
                                <FormLabel>Ride Name</FormLabel>
                                <FormControl>
                                    <Input placeholder="My Awesome Bike" {...field} />
                                </FormControl>
                                <FormMessage />
                                </FormItem>
                            )}
                            />
                            <FormField
                            control={form.control}
                            name="brand"
                            render={({ field }) => (
                                <FormItem>
                                <FormLabel>Brand</FormLabel>
                                <FormControl>
                                    <Input placeholder="e.g., Yamaha" {...field} />
                                </FormControl>
                                <FormMessage />
                                </FormItem>
                            )}
                            />
                            <FormField
                            control={form.control}
                            name="model"
                            render={({ field }) => (
                                <FormItem>
                                <FormLabel>Model</FormLabel>
                                <FormControl>
                                    <Input placeholder="e.g., NMAX" {...field} />
                                </FormControl>
                                <FormMessage />
                                </FormItem>
                            )}
                            />
                            <FormField
                            control={form.control}
                            name="year"
                            render={({ field }) => (
                                <FormItem>
                                <FormLabel>Year</FormLabel>
                                <FormControl>
                                    <Input type="number" {...field} />
                                </FormControl>
                                <FormMessage />
                                </FormItem>
                            )}
                            />
                            <FormField
                              control={form.control}
                              name="color"
                              render={({ field }) => (
                                <FormItem>
                                  <FormLabel>Color</FormLabel>
                                  <FormControl>
                                    <Input placeholder="e.g., Matte Black" {...field} />
                                  </FormControl>
                                  <FormMessage />
                                </FormItem>
                              )}
                            />
                            <FormField
                            control={form.control}
                            name="odometer"
                            render={({ field }) => (
                                <FormItem>
                                <FormLabel>Odometer (km)</FormLabel>
                                <FormControl>
                                    <Input type="number" {...field} />
                                </FormControl>
                                <FormMessage />
                                </FormItem>
                            )}
                            />
                             <FormField
                              control={form.control}
                              name="plate"
                              render={({ field }) => (
                                <FormItem>
                                  <FormLabel>Plate Number</FormLabel>
                                  <FormControl>
                                    <Input placeholder="e.g., B 1234 ABC" {...field} />
                                  </FormControl>
                                  <FormMessage />
                                </FormItem>
                              )}
                            />
                        </div>
                        <div className="space-y-4">
                             <FormField
                                control={form.control}
                                name="fuelBrand"
                                render={({ field }) => (
                                    <FormItem>
                                    <FormLabel>Fuel Brand</FormLabel>
                                    <Select
                                        onValueChange={field.onChange}
                                        defaultValue={field.value}
                                    >
                                        <FormControl>
                                        <SelectTrigger>
                                            <SelectValue placeholder="Select fuel brand" />
                                        </SelectTrigger>
                                        </FormControl>
                                        <SelectContent>
                                          <SelectItem value="Pertamina">Pertamina</SelectItem>
                                          <SelectItem value="Shell">Shell</SelectItem>
                                          <SelectItem value="BP">BP</SelectItem>
                                          <SelectItem value="Vivo">Vivo</SelectItem>
                                          <SelectItem value="Other">Other</SelectItem>
                                        </SelectContent>
                                    </Select>
                                    <FormMessage />
                                    </FormItem>
                                )}
                                />
                             <FormField
                              control={form.control}
                              name="vin"
                              render={({ field }) => (
                                <FormItem>
                                  <FormLabel>VIN (Optional)</FormLabel>
                                  <FormControl>
                                    <Input placeholder="Vehicle Identification Number" {...field} />
                                  </FormControl>
                                  <FormMessage />
                                </FormItem>
                              )}
                            />
                             <FormField
                              control={form.control}
                              name="engineNumber"
                              render={({ field }) => (
                                <FormItem>
                                  <FormLabel>Engine Number (Optional)</FormLabel>
                                  <FormControl>
                                    <Input placeholder="Engine serial number" {...field} />
                                  </FormControl>
                                  <FormMessage />
                                </FormItem>
                              )}
                            />
                             <FormField
                                control={form.control}
                                name="manufacturedDate"
                                render={({ field }) => (
                                    <FormItem className="flex flex-col">
                                    <FormLabel>Manufactured Date</FormLabel>
                                    <Popover>
                                        <PopoverTrigger asChild>
                                        <FormControl>
                                            <Button
                                            variant={"outline"}
                                            className={cn(
                                                "w-full pl-3 text-left font-normal",
                                                !field.value && "text-muted-foreground"
                                            )}
                                            >
                                            {field.value ? (
                                                format(field.value, "PPP")
                                            ) : (
                                                <span>Pick a date</span>
                                            )}
                                            <CalendarIcon className="ml-auto h-4 w-4 opacity-50" />
                                            </Button>
                                        </FormControl>
                                        </PopoverTrigger>
                                        <PopoverContent className="w-auto p-0" align="start">
                                        <Calendar
                                            mode="single"
                                            selected={field.value}
                                            onSelect={field.onChange}
                                            disabled={(date) =>
                                            date > new Date() || date < new Date("1900-01-01")
                                            }
                                            initialFocus
                                        />
                                        </PopoverContent>
                                    </Popover>
                                    <FormMessage />
                                    </FormItem>
                                )}
                                />
                             <FormField
                                control={form.control}
                                name="purchasedDate"
                                render={({ field }) => (
                                    <FormItem className="flex flex-col">
                                    <FormLabel>Purchased Date</FormLabel>
                                    <Popover>
                                        <PopoverTrigger asChild>
                                        <FormControl>
                                            <Button
                                            variant={"outline"}
                                            className={cn(
                                                "w-full pl-3 text-left font-normal",
                                                !field.value && "text-muted-foreground"
                                            )}
                                            >
                                            {field.value ? (
                                                format(field.value, "PPP")
                                            ) : (
                                                <span>Pick a date</span>
                                            )}
                                            <CalendarIcon className="ml-auto h-4 w-4 opacity-50" />
                                            </Button>
                                        </FormControl>
                                        </PopoverTrigger>
                                        <PopoverContent className="w-auto p-0" align="start">
                                        <Calendar
                                            mode="single"
                                            selected={field.value}
                                            onSelect={field.onChange}
                                            disabled={(date) =>
                                                date > new Date() || date < new Date("1900-01-01")
                                            }
                                            initialFocus
                                        />
                                        </PopoverContent>
                                    </Popover>
                                    <FormMessage />
                                    </FormItem>
                                )}
                                />
                        </div>
                    </div>

                    <div className="space-y-4">
                        <h3 className="text-lg font-medium">Specifications</h3>
                         <div className="grid md:grid-cols-3 gap-8">
                            <FormField
                            control={form.control}
                            name="engine"
                            render={({ field }) => (
                                <FormItem>
                                <FormLabel>Engine</FormLabel>
                                <FormControl>
                                    <Input placeholder="e.g., 155cc, Liquid-cooled" {...field} />
                                </FormControl>
                                <FormMessage />
                                </FormItem>
                            )}
                            />
                             <FormField
                            control={form.control}
                            name="avgSpeed"
                            render={({ field }) => (
                                <FormItem>
                                <FormLabel>Average Speed (km/h)</FormLabel>
                                <FormControl>
                                    <Input type="number" {...field} />
                                </FormControl>
                                <FormMessage />
                                </FormItem>
                            )}
                            />
                             <FormField
                            control={form.control}
                            name="fuelConsumption"
                            render={({ field }) => (
                                <FormItem>
                                <FormLabel>Fuel Consumption (km/L)</FormLabel>
                                <FormControl>
                                    <Input type="number" {...field} />
                                </FormControl>
                                <FormMessage />
                                </FormItem>
                            )}
                            />
                         </div>
                    </div>
                     <div className="space-y-4 rounded-lg border p-4">
                        <FormField
                            control={form.control}
                            name="autoPostToFeed"
                            render={({ field }) => (
                                <FormItem className="flex flex-row items-center justify-between">
                                    <div className="space-y-0.5">
                                        <FormLabel className="text-base">Share new look</FormLabel>
                                        <FormDescription>
                                            Post an update if you change the primary photo.
                                        </FormDescription>
                                    </div>
                                    <FormControl>
                                        <Switch
                                        checked={field.value}
                                        onCheckedChange={field.onChange}
                                        />
                                    </FormControl>
                                </FormItem>
                            )}
                        />
                        {autoPostToFeed && (
                             <FormField
                                control={form.control}
                                name="postCaption"
                                render={({ field }) => (
                                    <FormItem>
                                    <FormLabel>Add a caption</FormLabel>
                                    <FormControl>
                                        <Textarea
                                        placeholder="Add a personal touch to your post... (optional)"
                                        className="resize-none"
                                        {...field}
                                        />
                                    </FormControl>
                                    <FormMessage />
                                    </FormItem>
                                )}
                            />
                        )}
                    </div>


                    <div className="flex justify-end gap-2">
                        <Button type="button" variant="outline" onClick={() => router.back()}>Cancel</Button>
                        <Button type="submit" disabled={isSaving}>
                            {isSaving && <Loader2 className="w-4 h-4 mr-2 animate-spin" />}
                            Save Changes
                        </Button>
                    </div>
                </form>
                </Form>
            </CardContent>
        </Card>
    </div>
  )
}

    