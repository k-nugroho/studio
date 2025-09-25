
'use client';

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
import { CalendarIcon, ArrowLeft, Upload, Loader2, AlertCircle } from "lucide-react"
import { format } from "date-fns"
import { cn } from "@/lib/utils"
import { useRouter, useSearchParams } from 'next/navigation';
import { useToast } from '@/hooks/use-toast';
import Link from 'next/link';
import { Textarea } from '@/components/ui/textarea';
import React, { useState, useEffect, Suspense } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { storage, db } from '@/lib/firebase';
import { ref, uploadString, getDownloadURL } from 'firebase/storage';
import { addDoc, collection, query, where, onSnapshot, serverTimestamp } from 'firebase/firestore';
import Image from 'next/image';
import { Alert, AlertTitle, AlertDescription } from '@/components/ui/alert';
import type { Vehicle } from '@/lib/types';
import { useAuth } from '@/hooks/use-auth.tsx';
import { Switch } from '@/components/ui/switch';
import dynamic from 'next/dynamic';

const ImageCropper = dynamic(() => import('@/components/image-cropper'), {
  ssr: false,
  loading: () => <div className="flex justify-center items-center h-48"><Loader2 className="w-8 h-8 animate-spin text-primary" /></div>
});

const formSchema = z.object({
  name: z.string().min(2, 'Part name is required'),
  type: z.enum(['performance', 'cosmetic', 'accessory', 'gear', 'other']),
  purchasedAt: z.date({
    required_error: "A purchase date is required.",
  }),
  price: z.coerce.number().min(0).optional(),
  storeName: z.string().optional(),
  buyURL: z.string().url('Must be a valid URL').optional().or(z.literal('')),
  notes: z.string().optional(),
  photoURL: z.string().optional().or(z.literal('')),
  vehicleId: z.string().optional(),
  autoPostToFeed: z.boolean(),
  postCaption: z.string().optional(),
});

function AddPartForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { toast } = useToast();
  const { user, isLoading: isAuthLoading } = useAuth();
  
  const [open, setOpen] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isUploading, setIsUploading] = useState(false);
  const [newImage, setNewImage] = useState<string | null>(null);
  const [vehicles, setVehicles] = useState<Vehicle[]>([]);

  const defaultVehicleId = searchParams.get('vehicleId') || 'none';

  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      name: '',
      type: 'accessory',
      notes: '',
      price: 0,
      storeName: '',
      buyURL: '',
      photoURL: '',
      vehicleId: defaultVehicleId,
      autoPostToFeed: false,
      postCaption: '',
    },
  });

  const autoPostToFeed = useWatch({ control: form.control, name: 'autoPostToFeed' });


  useEffect(() => {
    if (!user) return;
    const q = query(collection(db, "vehicles"), where("ownerId", "==", user.uid));
    const unsubscribe = onSnapshot(q, (snapshot) => {
      setVehicles(snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Vehicle)));
    });
    return () => unsubscribe();
  }, [user]);


  const handleImageUpload = async (imageDataUrl: string) => {
    if (!storage || !user) {
        toast({ variant: "destructive", title: "Storage Not Configured" });
        return;
    }

    setIsUploading(true);
    try {
      const partId = `part-img-${user.uid}-${Date.now()}`;
      const storageRef = ref(storage, `inventory-photos/${partId}`);
      await uploadString(storageRef, imageDataUrl, 'data_url');
      const downloadURL = await getDownloadURL(storageRef);
      
      setNewImage(downloadURL);
      form.setValue('photoURL', downloadURL);
      setOpen(false);
      toast({ title: "Image Uploaded", description: "The image is ready. Save the form to add the part." });
    } catch (error) {
      console.error("Error uploading image:", error);
      toast({ variant: "destructive", title: "Upload Failed" });
    } finally {
      setIsUploading(false);
    }
  };


  async function onSubmit(values: z.infer<typeof formSchema>) {
    if (!user) return;
    setIsSubmitting(true);
    const finalVehicleId = values.vehicleId === 'none' ? undefined : values.vehicleId;
    
    try {
        const imageUrl = newImage || `https://picsum.photos/seed/part-${Date.now()}/400/300`;
        await addDoc(collection(db, "customizations"), {
            name: values.name,
            type: values.type,
            purchasedAt: values.purchasedAt.toISOString(),
            price: values.price,
            storeName: values.storeName,
            buyURL: values.buyURL,
            notes: values.notes,
            status: finalVehicleId ? 'Installed' : 'Available',
            photoURL: imageUrl,
            vehicleId: finalVehicleId,
            createdAt: serverTimestamp(),
            ownerId: user.uid,
        });

        toast({
            title: "Part Added",
            description: "The new part has been added to your inventory.",
        });

        if (values.autoPostToFeed) {
            const autoPostText = `Just got a new ${values.type} part! Check out my ${values.name}.`;
            const finalCaption = [autoPostText, values.postCaption].filter(Boolean).join('\n\n');
            const time = serverTimestamp();

            await addDoc(collection(db, 'adventurePosts'), {
                author: {
                    uid: user.uid,
                    name: user.name,
                    username: user.username,
                    photoURL: user.photoURL,
                },
                caption: finalCaption,
                type: 'photo',
                mediaURL: imageUrl,
                createdAt: time,
                lastActivityAt: time,
                likeCount: 0,
                commentCount: 0,
            });
            toast({
                title: "Posted to Feed!",
                description: "Your new part has been shared with the community."
            });
        }
        
        router.push(`/garage/corner/inventory`);
    } catch (error) {
        console.error("Error adding part: ", error);
        toast({ variant: "destructive", title: "Error", description: "Could not save the part."});
    } finally {
        setIsSubmitting(false);
    }
  }

  if (isAuthLoading) {
    return <div className="flex justify-center items-center h-64"><Loader2 className="w-8 h-8 animate-spin" /></div>;
  }

  return (
    <div className="space-y-8">
        <div className="flex items-center gap-4">
             <Button variant="outline" size="icon" asChild>
                <Link href={`/garage/corner/inventory`}>
                    <ArrowLeft />
                </Link>
            </Button>
            <div>
                <h1 className="text-2xl font-bold">Add to Inventory</h1>
                <p className="text-muted-foreground">Add a new part or gear you own.</p>
            </div>
        </div>
        <Card>
            <CardHeader>
                <CardTitle>New Item Details</CardTitle>
                <CardDescription>
                    Fill out the form below to add a new item to your inventory.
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
                                <Image src={newImage} alt="Part preview" fill className="object-cover rounded-md" />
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
                                <Input placeholder="e.g., Akrapovič Exhaust, Riding Jacket" {...field} />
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

                    <div className="space-y-4 rounded-lg border p-4">
                        <FormField
                            control={form.control}
                            name="autoPostToFeed"
                            render={({ field }) => (
                                <FormItem className="flex flex-row items-center justify-between">
                                    <div className="space-y-0.5">
                                        <FormLabel className="text-base">Post to feed</FormLabel>
                                        <FormDescription>
                                            Share your new part with the community.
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
                                        placeholder="Say something about your new part! (optional)"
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
                        <Button type="submit" disabled={isSubmitting}>
                            {isSubmitting && <Loader2 className="w-4 h-4 mr-2 animate-spin" />}
                            Save Item
                        </Button>
                    </div>
                </form>
                </Form>
            </CardContent>
        </Card>
    </div>
  )
}

export default function AddPartPage() {
    return (
        <Suspense fallback={<div className="flex justify-center items-center h-64"><Loader2 className="w-8 h-8 animate-spin"/></div>}>
            <AddPartForm />
        </Suspense>
    )
}
