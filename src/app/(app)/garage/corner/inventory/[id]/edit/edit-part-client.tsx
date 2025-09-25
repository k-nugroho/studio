
'use client';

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
import { useRouter } from 'next/navigation';
import { useToast } from '@/hooks/use-toast';
import Link from 'next/link';
import { Textarea } from '@/components/ui/textarea';
import type { Customization, Ride } from '@/lib/types';
import React, { useState, useEffect } from 'react';
import { storage, db } from '@/lib/firebase';
import { ref, uploadString, getDownloadURL } from 'firebase/storage';
import { doc, updateDoc, collection, onSnapshot, query, where, deleteDoc } from 'firebase/firestore';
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
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import dynamic from 'next/dynamic';

const ImageCropper = dynamic(() => import('@/components/image-cropper'), {
  ssr: false,
  loading: () => <div className="flex justify-center items-center h-48"><Loader2 className="w-8 h-8 animate-spin text-primary" /></div>
});


const formSchema = z.object({
  name: z.string().min(2, 'Part name is required'),
  type: z.enum(['performance', 'cosmetic', 'accessory', 'gear', 'other', 'customization']),
  purchasedAt: z.date({
    required_error: "A purchase date is required.",
  }),
  price: z.coerce.number().min(0).optional(),
  storeName: z.string().optional(),
  buyURL: z.string().url('Must be a valid URL').optional().or(z.literal('')),
  notes: z.string().optional(),
  photoURL: z.string().url('Must be a valid URL').optional().or(z.literal('')),
  rideId: z.string().optional(),
});

export default function EditPartClient({ part }: { part: Customization }) {
  const router = useRouter();
  const { toast } = useToast();
  const { user } = useAuth();
  
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [imagePreview, setImagePreview] = useState<string | null>(part?.photoURL || null);
  const [croppedImage, setCroppedImage] = useState<string | null>(null);
  const [openCropDialog, setOpenCropDialog] = useState(false);
  const [rides, setRides] = useState<Ride[]>([]);

  useEffect(() => {
    if (!user) return;
    const q = query(collection(db, "rides"), where("ownerId", "==", user.uid));
    const unsubscribe = onSnapshot(q, (snapshot) => {
      setRides(snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Ride)));
    });
    return () => unsubscribe();
  }, [user]);

  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      name: part?.name || '',
      type: part?.type || 'accessory',
      purchasedAt: part?.purchasedAt ? new Date(part.purchasedAt) : new Date(),
      price: part?.price || 0,
      storeName: part?.storeName || '',
      buyURL: part?.buyURL || '',
      notes: part?.notes || '',
      photoURL: part?.photoURL || '',
      rideId: part?.rideId || 'none',
    },
  });

  const handleCrop = (imageDataUrl: string) => {
    setCroppedImage(imageDataUrl);
    setImagePreview(imageDataUrl);
    setOpenCropDialog(false);
  };


  async function onSubmit(values: z.infer<typeof formSchema>) {
    if (!user) return;
    setIsSubmitting(true);

    let finalPhotoURL = imagePreview;

    try {
        if(croppedImage){
            const storageRef = ref(storage, `inventory-photos/${user.uid}/${part.id}`);
            await uploadString(storageRef, croppedImage, 'data_url');
            finalPhotoURL = await getDownloadURL(storageRef);
        }

        const partRef = doc(db, 'customizations', part.id);
        const finalRideId = values.rideId === 'none' ? null : values.rideId;
        
        await updateDoc(partRef, {
            ...values,
            photoURL: finalPhotoURL,
            rideId: finalRideId,
            purchasedAt: values.purchasedAt.toISOString(),
            status: finalRideId ? 'Installed' : 'Available',
        });

        toast({
            title: "Part Updated",
            description: "The part details have been saved.",
        });
        router.push(`/garage/corner/inventory`);
    } catch (error) {
        console.error("Error updating part:", error);
        toast({ variant: "destructive", title: "Update failed", description: "Could not save the part."});
    } finally {
        setIsSubmitting(false);
    }
  }

  const handleDelete = async () => {
    setIsSubmitting(true);
    const partRef = doc(db, 'customizations', part.id);
    try {
        await deleteDoc(partRef);
        toast({
            title: "Part Deleted",
            description: "The part has been removed from your inventory.",
        });
        router.push(`/garage/corner/inventory`);
    } catch (error) {
        console.error("Error deleting part:", error);
        toast({ variant: "destructive", title: "Deletion failed", description: "Could not delete the part."});
        setIsSubmitting(false);
    }
  }


  return (
    <div className="space-y-8 mb-24">
        <div className="flex items-center gap-4">
            <Button variant="outline" size="icon" asChild>
                <Link href={`/garage/corner/inventory`}>
                    <ArrowLeft />
                </Link>
            </Button>
            <div>
                <h1 className="text-2xl font-bold">Edit Item</h1>
                <p className="text-muted-foreground">Editing "{part.name}"</p>
            </div>
        </div>
        <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)} className="grid grid-cols-1 lg:grid-cols-3 gap-8 items-start">
                
                <div className="lg:col-span-1 space-y-8">
                    <Card>
                        <CardHeader>
                            <CardTitle>Item Image</CardTitle>
                        </CardHeader>
                        <CardContent className="flex flex-col items-center gap-4">
                             {!storage && (
                                <Alert variant="destructive">
                                    <AlertCircle className="h-4 w-4" />
                                    <AlertTitle>Image Upload Disabled</AlertTitle>
                                    <AlertDescription>
                                        Set <code>NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET</code> to enable uploads.
                                    </AlertDescription>
                                </Alert>
                                )}
                            <div className="relative w-48 h-48 rounded-md bg-muted flex items-center justify-center overflow-hidden">
                                {imagePreview ? (
                                    <Image src={imagePreview} alt={part.name} fill className="object-cover rounded-md" />
                                ) : (
                                    <span className="text-xs text-muted-foreground">Item Image</span>
                                )}
                            </div>
                            <Dialog open={openCropDialog} onOpenChange={setOpenCropDialog}>
                                <DialogTrigger asChild>
                                    <Button type="button" variant="outline" disabled={!storage}>
                                        <Upload className="w-4 h-4 mr-2" />
                                        Upload Image
                                    </Button>
                                </DialogTrigger>
                                <DialogContent>
                                    <DialogHeader>
                                        <DialogTitle>Upload Item Image</DialogTitle>
                                    </DialogHeader>
                                    <ImageCropper 
                                        onCrop={handleCrop}
                                    />
                                </DialogContent>
                            </Dialog>
                        </CardContent>
                    </Card>
                </div>

                <div className="lg:col-span-2 space-y-8">
                    <Card>
                        <CardHeader>
                            <CardTitle>Item Details</CardTitle>
                            <CardDescription>Update the core information for this part or gear.</CardDescription>
                        </CardHeader>
                        <CardContent className="space-y-6">
                            <FormField
                                control={form.control}
                                name="name"
                                render={({ field }) => (
                                    <FormItem>
                                    <FormLabel>Item Name</FormLabel>
                                    <FormControl>
                                        <Input placeholder="e.g., Akrapovič Exhaust" {...field} />
                                    </FormControl>
                                    <FormMessage />
                                    </FormItem>
                                )}
                            />
                            <FormField
                                control={form.control}
                                name="type"
                                render={({ field }) => (
                                    <FormItem>
                                    <FormLabel>Type</FormLabel>
                                    <Select onValueChange={field.onChange} defaultValue={field.value}>
                                        <FormControl>
                                        <SelectTrigger>
                                            <SelectValue placeholder="Select item type" />
                                        </SelectTrigger>
                                        </FormControl>
                                        <SelectContent>
                                            <SelectItem value="performance">Performance</SelectItem>
                                            <SelectItem value="cosmetic">Cosmetic</SelectItem>
                                            <SelectItem value="accessory">Accessory</SelectItem>
                                            <SelectItem value="gear">Gear</SelectItem>
                                            <SelectItem value="other">Other</SelectItem>
                                        </SelectContent>
                                    </Select>
                                    <FormMessage />
                                    </FormItem>
                                )}
                            />
                             <FormField
                                control={form.control}
                                name="notes"
                                render={({ field }) => (
                                    <FormItem>
                                    <FormLabel>Notes (Optional)</FormLabel>
                                    <FormControl>
                                        <Textarea
                                        placeholder="Any additional notes about the item..."
                                        className="resize-none"
                                        {...field}
                                        />
                                    </FormControl>
                                    <FormMessage />
                                    </FormItem>
                                )}
                            />
                        </CardContent>
                    </Card>
                    <Card>
                         <CardHeader>
                            <CardTitle>Purchase Information</CardTitle>
                        </CardHeader>
                        <CardContent className="space-y-6">
                            <div className="grid md:grid-cols-2 gap-6">
                                <FormField
                                    control={form.control}
                                    name="price"
                                    render={({ field }) => (
                                        <FormItem>
                                        <FormLabel>Price (Rp)</FormLabel>
                                        <FormControl>
                                            <Input type="number" placeholder="e.g., 1200000" {...field} />
                                        </FormControl>
                                        <FormMessage />
                                        </FormItem>
                                    )}
                                />
                                <FormField
                                    control={form.control}
                                    name="purchasedAt"
                                    render={({ field }) => (
                                        <FormItem className="flex flex-col">
                                        <FormLabel>Purchase Date</FormLabel>
                                        <Popover>
                                            <PopoverTrigger asChild>
                                            <FormControl>
                                                <Button
                                                variant={"outline"}
                                                className={cn("w-full pl-3 text-left font-normal", !field.value && "text-muted-foreground")}
                                                >
                                                {field.value ? (format(new Date(field.value), "PPP")) : (<span>Pick a date</span>)}
                                                <CalendarIcon className="ml-auto h-4 w-4 opacity-50" />
                                                </Button>
                                            </FormControl>
                                            </PopoverTrigger>
                                            <PopoverContent className="w-auto p-0" align="start">
                                            <Calendar
                                                mode="single"
                                                selected={field.value}
                                                onSelect={field.onChange}
                                                disabled={(date) => date > new Date() || date < new Date("1900-01-01")}
                                                initialFocus
                                            />
                                            </PopoverContent>
                                        </Popover>
                                        <FormMessage />
                                        </FormItem>
                                    )}
                                />
                            </div>
                            <div className="grid md:grid-cols-2 gap-6">
                                <FormField
                                    control={form.control}
                                    name="storeName"
                                    render={({ field }) => (
                                        <FormItem>
                                        <FormLabel>Store Name</FormLabel>
                                        <FormControl>
                                            <Input placeholder="e.g., Toko Racing Cemerlang" {...field} />
                                        </FormControl>
                                        <FormMessage />
                                        </FormItem>
                                    )}
                                />
                                <FormField
                                    control={form.control}
                                    name="buyURL"
                                    render={({ field }) => (
                                        <FormItem>
                                        <FormLabel>Product URL (Optional)</FormLabel>
                                        <FormControl>
                                            <Input placeholder="https://www.tokopedia.com/example-product" {...field} />
                                        </FormControl>
                                        <FormMessage />
                                        </FormItem>
                                    )}
                                />
                            </div>
                        </CardContent>
                    </Card>
                    <Card>
                        <CardHeader>
                            <CardTitle>Assignment</CardTitle>
                        </CardHeader>
                        <CardContent>
                             <FormField
                                control={form.control}
                                name="rideId"
                                render={({ field }) => (
                                    <FormItem>
                                    <FormLabel>Install on Ride (Optional)</FormLabel>
                                    <Select onValueChange={field.onChange} value={field.value || 'none'}>
                                        <FormControl>
                                        <SelectTrigger>
                                            <SelectValue placeholder="Keep in inventory" />
                                        </SelectTrigger>
                                        </FormControl>
                                        <SelectContent>
                                            <SelectItem value="none">None (Keep in inventory)</SelectItem>
                                            {rides.map(v => (
                                                <SelectItem key={v.id} value={v.id}>{v.brand} {v.model}</SelectItem>
                                            ))}
                                        </SelectContent>
                                    </Select>
                                    <FormMessage />
                                    </FormItem>
                                )}
                            />
                        </CardContent>
                    </Card>
                </div>
                <div className="fixed bottom-0 left-0 right-0 bg-background/80 backdrop-blur-sm border-t p-4 md:hidden">
                     <div className="flex justify-between items-center gap-2">
                        <Button type="button" variant="outline" onClick={() => router.back()} className="flex-1">Cancel</Button>
                        <Button type="submit" disabled={isSubmitting} className="flex-1">
                            {isSubmitting && <Loader2 className="w-4 h-4 mr-2 animate-spin" />}
                            Save Changes
                        </Button>
                    </div>
                </div>
                 <div className="hidden md:flex lg:col-span-3 justify-end gap-2">
                    <AlertDialog>
                        <AlertDialogTrigger asChild>
                            <Button variant="destructive" type="button" disabled={isSubmitting}>
                                <Trash2 className="w-4 h-4 mr-2" />
                                Delete
                            </Button>
                        </AlertDialogTrigger>
                        <AlertDialogContent>
                            <AlertDialogHeader>
                            <AlertDialogTitle>Are you absolutely sure?</AlertDialogTitle>
                            <AlertDialogDescription>
                                This action cannot be undone. This will permanently delete this item
                                from your inventory.
                            </AlertDialogDescription>
                            </AlertDialogHeader>
                            <AlertDialogFooter>
                            <AlertDialogCancel>Cancel</AlertDialogCancel>
                            <AlertDialogAction onClick={handleDelete}>Continue</AlertDialogAction>
                            </AlertDialogFooter>
                        </AlertDialogContent>
                    </AlertDialog>
                    <Button type="button" variant="outline" onClick={() => router.back()}>Cancel</Button>
                    <Button type="submit" disabled={isSubmitting}>
                        {isSubmitting && <Loader2 className="w-4 h-4 mr-2 animate-spin" />}
                        Save Changes
                    </Button>
                </div>
            </form>
        </Form>
    </div>
  )
}
