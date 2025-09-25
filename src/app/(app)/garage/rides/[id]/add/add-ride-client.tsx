
'use client';

import { useState, useEffect, useRef } from 'react';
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
import { useRouter } from 'next/navigation';
import { useToast } from '@/hooks/use-toast';
import Link from 'next/link';
import { storage, db } from '@/lib/firebase';
import { ref, uploadString, getDownloadURL } from 'firebase/storage';
import { collection, addDoc, serverTimestamp } from 'firebase/firestore';
import Image from 'next/image';
import { Alert, AlertTitle, AlertDescription } from '@/components/ui/alert';
import { useAuth } from '@/hooks/use-auth.tsx';
import { Switch } from '@/components/ui/switch';
import { Textarea } from '@/components/ui/textarea';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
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
  photoURL: z.string().url('A photo is required.').min(1, 'A photo is required.'),
  manufacturedDate: z.date().optional(),
  purchasedDate: z.date().optional(),
  engine: z.string().optional(),
  avgSpeed: z.coerce.number().optional(),
  fuelConsumption: z.coerce.number().optional(),
  autoPostToFeed: z.boolean(),
  postCaption: z.string().optional(),
});

export default function AddRideClient() {
  const router = useRouter();
  const { toast } = useToast();
  const { user, isLoading: isAuthLoading } = useAuth();

  const [isSaving, setIsSaving] = useState(false);
  const [imagePreview, setImagePreview] = useState<string | null>(null);
  const [croppedImage, setCroppedImage] = useState<string | null>(null);
  const [openCropDialog, setOpenCropDialog] = useState(false);

  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      name: '',
      brand: '',
      model: '',
      year: new Date().getFullYear(),
      color: '',
      odometer: 0,
      plate: '',
      vin: '',
      engineNumber: '',
      fuelBrand: 'Pertamina',
      photoURL: '',
      engine: '',
      avgSpeed: 0,
      fuelConsumption: 0,
      autoPostToFeed: false,
      postCaption: '',
    },
  });

  const { brand, model, autoPostToFeed } = useWatch({ control: form.control });

  useEffect(() => {
    const nameValue = form.getValues('name');
    if (!nameValue || nameValue === brand || nameValue === `${brand} ${model}`.trim()) {
        const newName = [brand, model].filter(Boolean).join(' ');
        if (newName) {
            form.setValue('name', newName, { shouldValidate: true });
        }
    }
  }, [brand, model, form]);
  
  const handleCrop = (imageDataUrl: string) => {
    setCroppedImage(imageDataUrl);
    setImagePreview(imageDataUrl);
    form.setValue('photoURL', imageDataUrl); // Set a temporary value to pass validation
    setOpenCropDialog(false);
  };

  async function onSubmit(values: z.infer<typeof formSchema>) {
    if (!user) {
        toast({
            variant: "destructive",
            title: "Not Authenticated",
            description: "You must be logged in to add a ride.",
        });
        return;
    }
    if (!croppedImage) {
        toast({ variant: 'destructive', title: "Image Required", description: "Please upload and crop an image for your ride."});
        return;
    }
    setIsSaving(true);
    let imageUrl = '';

    try {
        const storageRef = ref(storage, `user-content/${user.uid}/ride-photos/${Date.now()}`);
        await uploadString(storageRef, croppedImage, 'data_url');
        imageUrl = await getDownloadURL(storageRef);

        const newRideData = {
          ...values,
          ownerId: user.uid,
          createdAt: serverTimestamp(),
          photoURL: imageUrl,
          gallery: [imageUrl],
          manufacturedDate: values.manufacturedDate?.toISOString(),
          purchasedDate: values.purchasedDate?.toISOString(),
          specs: {
            engine: values.engine || '',
            avgSpeed: values.avgSpeed || 0,
            fuelConsumption: values.fuelConsumption || 0,
          }
        };
        
        const { engine, avgSpeed, fuelConsumption, autoPostToFeed, postCaption, ...mainData } = newRideData;

        const rideDocRef = await addDoc(collection(db, 'rides'), mainData);
        const rideId = rideDocRef.id;

        const storyPostData = {
            author: {
                uid: user.uid,
                name: user.name,
                username: user.username,
                photoURL: user.photoURL,
            },
            rideId: rideId,
            caption: `Ownership started for ${values.name}.`,
            type: 'milestone' as const,
            privacy: 'private',
            mediaURL: imageUrl,
            createdAt: values.purchasedDate || serverTimestamp(),
            lastActivityAt: values.purchasedDate || serverTimestamp(),
            likeCount: 0,
            commentCount: 0,
        };
        await addDoc(collection(db, 'adventurePosts'), storyPostData);

        toast({
          title: "Ride Added!",
          description: "Your Ride Story is set up—add a cover or keep it private for now.",
          action: (
            <Link href={`/story/${rideId}`}>
                <Button variant="outline">Open Ride Story</Button>
            </Link>
          )
        });

        if (autoPostToFeed) {
            const autoPostText = `Just got a new bike! Check out my ${values.name}.`;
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
                description: "Your new ride has been shared with the community."
            });
        }

        router.push(`/garage/rides/${rideId}`);
    } catch (error) {
        console.error("Error adding ride:", error);
        toast({
            variant: "destructive",
            title: "Save Failed",
            description: "There was a problem saving your ride.",
        });
    } finally {
        setIsSaving(false);
    }
  }
  
  if (isAuthLoading) {
      return (
          <div className="flex justify-center items-center h-full">
              <Loader2 className="w-8 h-8 animate-spin text-primary" />
          </div>
      );
  }

  return (
    <div className="space-y-8">
        <div className="flex items-center gap-4">
             <Button variant="outline" size="icon" asChild>
                <Link href={`/garage/rides`}>
                    <ArrowLeft />
                </Link>
            </Button>
            <h1 className="text-2xl font-bold">Add New Ride</h1>
        </div>
        <Card>
            <CardHeader>
            <CardTitle>Ride Details</CardTitle>
            <CardDescription>
                Fill in the information for your new ride.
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
                            {imagePreview ? (
                                <Image src={imagePreview} alt="Ride preview" fill className="object-cover" />
                            ) : (
                                <span className="text-sm text-muted-foreground">Ride Image</span>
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
                                    <DialogTitle>Crop Your Ride Image</DialogTitle>
                                </DialogHeader>
                                <ImageCropper onCrop={handleCrop} />
                            </DialogContent>
                        </Dialog>
                    </div>

                    <div className="grid md:grid-cols-2 gap-8">
                        <div className="space-y-4">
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
                                        <FormLabel className="text-base">Post to feed</FormLabel>
                                        <FormDescription>
                                            Share your new ride with the community.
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
                                        placeholder="Say something about your new bike! (optional)"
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
                            Save Ride
                        </Button>
                    </div>
                </form>
                </Form>
            </CardContent>
        </Card>
    </div>
  )
}
