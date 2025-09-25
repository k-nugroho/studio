
'use client';

import { useState, useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Button } from '@/components/ui/button';
import {
  Form,
  FormControl,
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
import { CalendarIcon, ArrowLeft, Upload, Loader2, AlertCircle, Trash2 } from "lucide-react"
import { format } from "date-fns"
import { cn } from "@/lib/utils"
import type { Ride } from '@/lib/types';
import { notFound, useRouter } from 'next/navigation';
import { useToast } from '@/hooks/use-toast';
import Link from 'next/link';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { storage, db } from '@/lib/firebase';
import { ref, uploadString, getDownloadURL } from 'firebase/storage';
import { doc, updateDoc, deleteDoc, collection, query, where, getDocs, writeBatch } from 'firebase/firestore';
import Image from 'next/image';
import { Alert, AlertTitle, AlertDescription } from '@/components/ui/alert';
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
import dynamic from 'next/dynamic';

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
  photoURL: z.string().url('Must be a valid URL').optional().or(z.literal('')),
  manufacturedDate: z.date().optional(),
  purchasedDate: z.date().optional(),
  engine: z.string().optional(),
  avgSpeed: z.coerce.number().optional(),
  fuelConsumption: z.coerce.number().optional(),
});

export default function EditRideClient({ ride }: { ride: Ride }) {
  const router = useRouter();
  const { toast } = useToast();
  const { user } = useAuth();

  const [open, setOpen] = useState(false);
  const [isUploading, setIsUploading] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [newImage, setNewImage] = useState<string | null>(ride?.photoURL || null);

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
    },
  });

  if (!ride) {
    notFound();
  }

  const handleImageUpload = async (imageDataUrl: string) => {
    if (!storage || !user) {
        toast({
            variant: "destructive",
            title: "Upload Prerequisites Missing",
            description: "User not authenticated or storage not configured.",
        });
        return;
    }
    setIsUploading(true);
    try {
      const storageRef = ref(storage, `user-content/${user.uid}/ride-photos/${ride.id}/${Date.now()}`);
      await uploadString(storageRef, imageDataUrl, 'data_url');
      const downloadURL = await getDownloadURL(storageRef);
      
      setNewImage(downloadURL);
      form.setValue('photoURL', downloadURL);
      setOpen(false);

      toast({
        title: "Image Uploaded",
        description: "The image is ready. Save the form to apply changes.",
      });
    } catch (error) {
      console.error("Error uploading image:", error);
      toast({
        variant: "destructive",
        title: "Upload Failed",
        description: "There was a problem uploading your image.",
      });
      throw error;
    } finally {
        setIsUploading(false);
    }
  };

  async function onSubmit(values: z.infer<typeof formSchema>) {
    setIsSaving(true);
    const rideRef = doc(db, 'rides', ride.id);

    try {
        const updatedRideData = {
          ...values,
          photoURL: newImage || ride.photoURL,
          manufacturedDate: values.manufacturedDate?.toISOString(),
          purchasedDate: values.purchasedDate?.toISOString(),
          specs: {
            engine: values.engine || '',
            avgSpeed: values.avgSpeed || 0,
            fuelConsumption: values.fuelConsumption || 0,
          }
        };

        // Remove the fields that are not part of the main ride document structure in this form
        const { engine, avgSpeed, fuelConsumption, ...mainData } = updatedRideData;

        await updateDoc(rideRef, mainData);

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
    // Immediately navigate away to prevent the current page from trying to re-render with deleted data
    router.push(`/garage/rides`);
    
    // Use a short timeout to allow the navigation to complete before starting deletion
    setTimeout(async () => {
      setIsSaving(true);
      try {
          const collectionsToDelete = ['maintenanceItems', 'tasks', 'customizations', 'adventurePosts'];
          const batch = writeBatch(db);

          // Delete documents in associated collections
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
                     {!storage && (
                      <Alert variant="destructive">
                          <AlertCircle className="h-4 w-4" />
                          <AlertTitle>Image Upload Disabled</AlertTitle>
                          <AlertDescription>
                              To upload ride images, please set the <code>NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET</code> environment variable.
                          </AlertDescription>
                      </Alert>
                    )}
                    <div className="flex flex-col items-center gap-4">
                        <div className="relative w-full aspect-square max-w-sm rounded-md bg-muted flex items-center justify-center overflow-hidden">
                            {newImage ? (
                                <Image src={newImage} alt="Ride preview" fill className="object-cover" />
                            ) : (
                                <span className="text-sm text-muted-foreground">Ride Image</span>
                            )}
                        </div>
                         <Dialog open={open} onOpenChange={setOpen}>
                            <DialogTrigger asChild>
                                <Button type="button" variant="outline" disabled={!storage}>
                                    <Upload className="w-4 h-4 mr-2" />
                                    Upload New Image
                                </Button>
                            </DialogTrigger>
                            <DialogContent>
                                <DialogHeader>
                                    <DialogTitle>Upload Ride Image</DialogTitle>
                                </DialogHeader>
                                <ImageCropper 
                                    onCrop={handleImageUpload}
                                    isUploading={isUploading}
                                    onUploadStart={() => setIsUploading(true)}
                                    onUploadComplete={() => setIsUploading(false)}
                                    aspect={1}
                                />
                            </DialogContent>
                        </Dialog>
                    </div>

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
