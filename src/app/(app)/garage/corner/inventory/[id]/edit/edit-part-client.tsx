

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
import type { Customization, Vehicle } from '@/lib/types';
import { useState, useEffect } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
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
  vehicleId: z.string().optional(),
});

export default function EditCustomizationClient({ part }: { part: Customization }) {
  const router = useRouter();
  const { toast } = useToast();
  const { user } = useAuth();
  
  const [open, setOpen] = useState(false);
  const [isUploading, setIsUploading] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [newImage, setNewImage] = useState<string | null>(part?.photoURL || null);
  const [vehicles, setVehicles] = useState<Vehicle[]>([]);

  useEffect(() => {
    if (!user) return;
    const q = query(collection(db, "vehicles"), where("ownerId", "==", user.uid));
    const unsubscribe = onSnapshot(q, (snapshot) => {
      setVehicles(snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Vehicle)));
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
      vehicleId: part?.vehicleId || 'none',
    },
  });

  const handleImageUpload = async (imageDataUrl: string) => {
    if (!storage || !user) {
        toast({ variant: "destructive", title: "Storage Not Configured" });
        return;
    }

    setIsUploading(true);
    try {
      const storageRef = ref(storage, `inventory-photos/${user.uid}/${part.id}`);
      await uploadString(storageRef, imageDataUrl, 'data_url');
      const downloadURL = await getDownloadURL(storageRef);
      setNewImage(downloadURL);
      form.setValue('photoURL', downloadURL);
      setOpen(false);
      toast({ title: "Image Uploaded" });
    } catch (error) {
      toast({ variant: "destructive", title: "Upload Failed" });
      throw error;
    } finally {
        setIsUploading(false);
    }
  };

  async function onSubmit(values: z.infer<typeof formSchema>) {
    setIsSubmitting(true);
    const partRef = doc(db, 'customizations', part.id);
    const finalVehicleId = values.vehicleId === 'none' ? undefined : values.vehicleId;
    
    try {
        await updateDoc(partRef, {
            ...values,
            photoURL: newImage || part.photoURL,
            vehicleId: finalVehicleId,
            purchasedAt: values.purchasedAt.toISOString(),
            status: finalVehicleId ? 'Installed' : 'Available',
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
    <div className="space-y-8">
        <div className="flex items-center justify-between gap-4">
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
             <AlertDialog>
                <AlertDialogTrigger asChild>
                    <Button variant="destructive">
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
        </div>
        <Card>
            <CardHeader>
                <CardTitle>Edit Item Details</CardTitle>
                <CardDescription>
                    Update the information for this part or gear.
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
                              To upload images, please set the <code>NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET</code> environment variable.
                          </AlertDescription>
                      </Alert>
                    )}
                    <div className="flex flex-col items-center gap-4">
                        <div className="relative w-48 h-48 rounded-md bg-muted flex items-center justify-center overflow-hidden">
                            {newImage ? (
                                <Image src={newImage} alt={part.name} fill className="object-cover rounded-md" />
                            ) : (
                                <span className="text-xs text-muted-foreground">Item Image</span>
                            )}
                        </div>
                        <Dialog open={open} onOpenChange={setOpen}>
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
                                    onCrop={handleImageUpload}
                                    isUploading={isUploading}
                                    onUploadStart={() => setIsUploading(true)}
                                    onUploadComplete={() => setIsUploading(false)}
                                    aspect={1}
                                />
                            </DialogContent>
                        </Dialog>
                    </div>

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
                    
                    <div className="grid md:grid-cols-2 gap-8">
                        <FormField
                            control={form.control}
                            name="type"
                            render={({ field }) => (
                                <FormItem>
                                <FormLabel>Type</FormLabel>
                                <Select
                                    onValueChange={field.onChange}
                                    defaultValue={field.value}
                                >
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
                            name="purchasedAt"
                            render={({ field }) => (
                                <FormItem className="flex flex-col">
                                <FormLabel>Purchase Date</FormLabel>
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
                                            format(new Date(field.value), "PPP")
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

                     <div className="grid md:grid-cols-2 gap-8">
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
                    </div>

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
                    
                     <FormField
                        control={form.control}
                        name="vehicleId"
                        render={({ field }) => (
                            <FormItem>
                            <FormLabel>Install on Vehicle (Optional)</FormLabel>
                            <Select onValueChange={field.onChange} defaultValue={field.value}>
                                <FormControl>
                                <SelectTrigger>
                                    <SelectValue placeholder="Keep in inventory" />
                                </SelectTrigger>
                                </FormControl>
                                <SelectContent>
                                    <SelectItem value="none">None (Keep in inventory)</SelectItem>
                                    {vehicles.map(v => (
                                        <SelectItem key={v.id} value={v.id}>{v.brand} {v.model}</SelectItem>
                                    ))}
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

                    <div className="flex justify-end gap-2">
                        <Button type="button" variant="outline" onClick={() => router.back()}>Cancel</Button>
                        <Button type="submit" disabled={isSubmitting}>
                            {isSubmitting && <Loader2 className="w-4 h-4 mr-2 animate-spin" />}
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
