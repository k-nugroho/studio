
'use client';

import { useState } from 'react';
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
import type { Vehicle } from '@/lib/types';
import { notFound, useRouter } from 'next/navigation';
import { useToast } from '@/hooks/use-toast';
import Link from 'next/link';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import ImageCropper from '@/components/image-cropper';
import { storage, db } from '@/lib/firebase';
import { ref, uploadString, getDownloadURL } from 'firebase/storage';
import { doc, updateDoc, deleteDoc } from 'firebase/firestore';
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
} from "@/components/ui/alert-dialog"

const formSchema = z.object({
  name: z.string().min(1, "Vehicle name is required"),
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

export default function EditVehicleClient({ vehicle }: { vehicle: Vehicle }) {
  const router = useRouter();
  const { toast } = useToast();
  const { user } = useAuth();

  const [open, setOpen] = useState(false);
  const [isUploading, setIsUploading] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [newImage, setNewImage] = useState<string | null>(vehicle?.photoURL || null);

  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      name: vehicle?.name || `${vehicle?.brand} ${vehicle?.model}`,
      brand: vehicle?.brand,
      model: vehicle?.model,
      year: vehicle?.year,
      color: vehicle?.color || '',
      odometer: vehicle?.odometer,
      plate: vehicle?.plate,
      vin: vehicle?.vin || '',
      engineNumber: vehicle?.engineNumber || '',
      fuelBrand: vehicle?.fuelBrand,
      photoURL: vehicle?.photoURL,
      manufacturedDate: vehicle?.manufacturedDate ? new Date(vehicle.manufacturedDate) : undefined,
      purchasedDate: vehicle?.purchasedDate ? new Date(vehicle.purchasedDate) : undefined,
      engine: vehicle?.specs?.engine || '',
      avgSpeed: vehicle?.specs?.avgSpeed || 0,
      fuelConsumption: vehicle?.specs?.fuelConsumption || 0,
    },
  });

  if (!vehicle) {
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
      const storageRef = ref(storage, `user-content/${user.uid}/vehicle-photos/${vehicle.id}/${Date.now()}`);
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
    const vehicleRef = doc(db, 'vehicles', vehicle.id);

    try {
        const updatedVehicleData = {
          ...values,
          photoURL: newImage || vehicle.photoURL,
          manufacturedDate: values.manufacturedDate?.toISOString(),
          purchasedDate: values.purchasedDate?.toISOString(),
          specs: {
            engine: values.engine || '',
            avgSpeed: values.avgSpeed || 0,
            fuelConsumption: values.fuelConsumption || 0,
          }
        };

        // Remove the fields that are not part of the main vehicle document structure in this form
        const { engine, avgSpeed, fuelConsumption, ...mainData } = updatedVehicleData;

        await updateDoc(vehicleRef, mainData);

        toast({
          title: "Vehicle Updated",
          description: "Your vehicle's details have been saved.",
        });
        router.push(`/garage/${vehicle.id}`);
    } catch (error) {
        console.error("Error updating vehicle:", error);
        toast({
            variant: "destructive",
            title: "Update Failed",
            description: "There was a problem saving your vehicle's details.",
        });
    } finally {
        setIsSaving(false);
    }
  }

  const handleDelete = async () => {
    setIsSaving(true);
    const vehicleRef = doc(db, 'vehicles', vehicle.id);
    try {
        await deleteDoc(vehicleRef);
        toast({
            title: "Vehicle Deleted",
            description: "The vehicle has been removed from your garage.",
        });
        router.push(`/garage/vehicles`);
    } catch (error) {
        console.error("Error deleting vehicle:", error);
        toast({
            variant: "destructive",
            title: "Deletion Failed",
            description: "Could not delete the vehicle. Please try again.",
        });
    } finally {
        setIsSaving(false);
    }
  }


  return (
    <div className="space-y-8">
        <div className="flex items-center justify-between gap-4">
            <div className="flex items-center gap-4">
                 <Button variant="outline" size="icon" asChild>
                    <Link href={`/garage/${vehicle.id}`}>
                        <ArrowLeft />
                    </Link>
                </Button>
                <h1 className="text-2xl font-bold">Edit {vehicle.name}</h1>
            </div>
             <AlertDialog>
                <AlertDialogTrigger asChild>
                    <Button variant="destructive" size="sm" disabled={isSaving}>
                        <Trash2 className="w-4 h-4 mr-2" />
                        Delete Vehicle
                    </Button>
                </AlertDialogTrigger>
                <AlertDialogContent>
                    <AlertDialogHeader>
                    <AlertDialogTitle>Are you absolutely sure?</AlertDialogTitle>
                    <AlertDialogDescription>
                        This action cannot be undone. This will permanently delete this
                        vehicle and all its associated data (maintenance logs, todos, etc.).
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
            <CardTitle>Edit Vehicle Details</CardTitle>
            <CardDescription>
                Update the information for your vehicle below.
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
                              To upload vehicle images, please set the <code>NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET</code> environment variable.
                          </AlertDescription>
                      </Alert>
                    )}
                    <div className="flex flex-col items-center gap-4">
                        <div className="relative w-full aspect-square max-w-sm rounded-md bg-muted flex items-center justify-center overflow-hidden">
                            {newImage ? (
                                <Image src={newImage} alt="Vehicle preview" fill className="object-cover" />
                            ) : (
                                <span className="text-sm text-muted-foreground">Vehicle Image</span>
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
                                    <DialogTitle>Upload Vehicle Image</DialogTitle>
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
                                <FormLabel>Vehicle Name</FormLabel>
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
