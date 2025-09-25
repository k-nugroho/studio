
'use client';

import { useFieldArray, useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { useRouter } from 'next/navigation';
import { Button } from '@/components/ui/button';
import { ArrowLeft, Plus, Trash2, User, Upload, AlertCircle, Loader2 } from 'lucide-react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { useToast } from '@/hooks/use-toast';
import Link from 'next/link';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import React, { useState } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { storage, db } from '@/lib/firebase';
import { ref, uploadString, getDownloadURL } from 'firebase/storage';
import { collection, addDoc, serverTimestamp } from 'firebase/firestore';
import Image from 'next/image';
import { Alert, AlertTitle, AlertDescription } from '@/components/ui/alert';
import dynamic from 'next/dynamic';

const ImageCropper = dynamic(() => import('@/components/image-cropper'), {
  ssr: false,
  loading: () => <div className="flex justify-center items-center h-48"><Loader2 className="w-8 h-8 animate-spin text-primary" /></div>
});

const mechanicSchema = z.object({
    id: z.string(),
    name: z.string().min(2, 'Mechanic name is required'),
    whatsapp: z.string().optional(),
    rating: z.enum(['good', 'bad']).optional(),
});

const formSchema = z.object({
  name: z.string().min(3, 'Workshop name must be at least 3 characters.'),
  category: z.enum(['general', 'custom', 'official_dealer', 'paint']),
  address: z.string().min(10, 'Address must be at least 10 characters.'),
  photoURL: z.string().url('A photo URL is required.').optional().or(z.literal('')),
  whatsapp: z.string().optional(),
  notes: z.string().optional(),
  mechanics: z.array(mechanicSchema).optional(),
});

export default function AddWorkshopPage() {
  const router = useRouter();
  const { toast } = useToast();
  const [open, setOpen] = useState(false);
  const [isUploading, setIsUploading] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [newImage, setNewImage] = useState<string | null>(null);

  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
        name: '',
        category: 'general',
        address: '',
        photoURL: '',
        whatsapp: '',
        notes: '',
        mechanics: [],
    },
  });
  
  const { fields, append, remove } = useFieldArray({
    control: form.control,
    name: "mechanics",
  });

  const handleImageUpload = async (imageDataUrl: string) => {
    if (!storage) {
        toast({ variant: "destructive", title: "Storage Not Configured" });
        return;
    }
    setIsUploading(true);
    try {
      const workshopId = `ws-img-${Date.now()}`;
      const storageRef = ref(storage, `workshop-photos/${workshopId}`);
      await uploadString(storageRef, imageDataUrl, 'data_url');
      const downloadURL = await getDownloadURL(storageRef);
      setNewImage(downloadURL);
      form.setValue('photoURL', downloadURL);
      setOpen(false);
      toast({ title: "Image Uploaded", description: "Image is ready. Save the form to finish." });
    } catch (error) {
      toast({ variant: "destructive", title: "Upload Failed" });
      console.error(error);
    } finally {
        setIsUploading(false);
    }
  };

  async function onSubmit(values: z.infer<typeof formSchema>) {
    setIsSubmitting(true);
    if (!db) {
        toast({ variant: "destructive", title: "Database Error", description: "Firestore is not connected." });
        setIsSubmitting(false);
        return;
    }
    
    const photo = newImage || `https://picsum.photos/seed/ws-${Date.now()}/600/400`;

    try {
        await addDoc(collection(db, "workshops"), {
            ...values,
            photoURL: photo,
            createdAt: serverTimestamp(),
        });
        toast({
            title: "Workshop Added",
            description: "The new workshop has been saved.",
        });
        router.push(`/garage/workshops`);
        router.refresh();
    } catch(error) {
        console.error("Error adding workshop: ", error);
        toast({
            variant: "destructive",
            title: "Error",
            description: "Could not save the workshop. Please try again.",
        });
    } finally {
        setIsSubmitting(false);
    }
  }

  return (
    <div className="space-y-8">
      <div className="flex items-center gap-4">
        <Button variant="outline" size="icon" asChild>
          <Link href="/garage/workshops">
            <ArrowLeft />
          </Link>
        </Button>
        <div>
          <h1 className="text-2xl font-bold">Add Workshop</h1>
          <p className="text-muted-foreground">Add a new favorite workshop to your list.</p>
        </div>
      </div>
      <Form {...form}>
        <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-8">
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 items-start">
                <Card className="lg:col-span-2">
                    <CardHeader>
                        <CardTitle>Workshop Details</CardTitle>
                    </CardHeader>
                    <CardContent className="space-y-6">
                        {!storage && (
                        <Alert variant="destructive">
                            <AlertCircle className="h-4 w-4" />
                            <AlertTitle>Image Upload Disabled</AlertTitle>
                            <AlertDescription>
                                To upload workshop images, please set the <code>NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET</code> environment variable.
                            </AlertDescription>
                        </Alert>
                        )}
                        <div className="flex flex-col items-center gap-4">
                            <div className="relative w-full aspect-video rounded-md bg-muted flex items-center justify-center overflow-hidden">
                                {newImage ? (
                                    <Image src={newImage} alt="Workshop preview" fill className="object-cover rounded-md" />
                                ) : (
                                    <span className="text-sm text-muted-foreground">Workshop Image</span>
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
                                        <DialogTitle>Upload Workshop Image</DialogTitle>
                                    </DialogHeader>
                                    <ImageCropper 
                                        onCrop={handleImageUpload}
                                        isUploading={isUploading}
                                        onUploadStart={() => setIsUploading(true)}
                                        onUploadComplete={() => setIsUploading(false)}
                                        aspect={16/9}
                                    />
                                </DialogContent>
                            </Dialog>
                        </div>
                        <div className="grid md:grid-cols-2 gap-6">
                            <FormField
                                control={form.control}
                                name="name"
                                render={({ field }) => (
                                    <FormItem>
                                        <FormLabel>Workshop Name</FormLabel>
                                        <FormControl><Input placeholder="e.g., Bengkel Maju Jaya" {...field} /></FormControl>
                                        <FormMessage />
                                    </FormItem>
                                )}
                            />
                            <FormField
                                control={form.control}
                                name="category"
                                render={({ field }) => (
                                    <FormItem>
                                    <FormLabel>Category</FormLabel>
                                    <Select onValueChange={field.onChange} defaultValue={field.value}>
                                        <FormControl><SelectTrigger><SelectValue placeholder="Select a category" /></SelectTrigger></FormControl>
                                        <SelectContent>
                                            <SelectItem value="general">General</SelectItem>
                                            <SelectItem value="custom">Custom</SelectItem>
                                            <SelectItem value="official_dealer">Official Dealer</SelectItem>
                                            <SelectItem value="paint">Paint</SelectItem>
                                        </SelectContent>
                                    </Select>
                                    <FormMessage />
                                    </FormItem>
                                )}
                            />
                        </div>
                        <FormField
                            control={form.control}
                            name="address"
                            render={({ field }) => (
                                <FormItem>
                                    <FormLabel>Address</FormLabel>
                                    <FormControl><Textarea placeholder="Full address of the workshop" {...field} /></FormControl>
                                    <FormMessage />
                                </FormItem>
                            )}
                        />
                         <div className="grid md:grid-cols-2 gap-6">
                             <FormField
                                control={form.control}
                                name="whatsapp"
                                render={({ field }) => (
                                    <FormItem>
                                        <FormLabel>WhatsApp Number (Optional)</FormLabel>
                                        <FormControl><Input placeholder="e.g., 628123456789" {...field} /></FormControl>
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
                                    <FormLabel>Notes (Optional)</FormLabel>
                                    <FormControl><Textarea placeholder="Any additional notes about this workshop..." {...field} /></FormControl>
                                    <FormMessage />
                                </FormItem>
                            )}
                        />
                    </CardContent>
                </Card>
                <Card>
                    <CardHeader>
                        <CardTitle>Mechanics</CardTitle>
                        <CardDescription>Add trusted mechanics at this workshop.</CardDescription>
                    </CardHeader>
                    <CardContent className="space-y-4">
                        {fields.map((field, index) => (
                            <div key={field.id} className="p-3 border rounded-lg space-y-3">
                                <div className="flex items-center justify-between">
                                    <p className="font-semibold flex items-center gap-2"><User className="w-4 h-4"/>Mechanic #{index + 1}</p>
                                    <Button
                                        type="button"
                                        variant="ghost"
                                        size="icon"
                                        onClick={() => remove(index)}
                                    >
                                        <Trash2 className="h-4 w-4 text-destructive" />
                                    </Button>
                                </div>
                                <FormField
                                    control={form.control}
                                    name={`mechanics.${index}.name`}
                                    render={({ field }) => (
                                        <FormItem>
                                            <FormLabel>Name</FormLabel>
                                            <FormControl><Input {...field} placeholder="Mechanic's name" /></FormControl>
                                            <FormMessage />
                                        </FormItem>
                                    )}
                                />
                                <FormField
                                    control={form.control}
                                    name={`mechanics.${index}.whatsapp`}
                                    render={({ field }) => (
                                        <FormItem>
                                            <FormLabel>WhatsApp (Optional)</FormLabel>
                                            <FormControl><Input {...field} placeholder="e.g., 628120000000" /></FormControl>
                                            <FormMessage />
                                        </FormItem>
                                    )}
                                />
                                <FormField
                                    control={form.control}
                                    name={`mechanics.${index}.rating`}
                                    render={({ field }) => (
                                        <FormItem className="space-y-3">
                                            <FormLabel>Rating</FormLabel>
                                            <FormControl>
                                                <RadioGroup
                                                onValueChange={field.onChange}
                                                defaultValue={field.value}
                                                className="flex space-x-4"
                                                >
                                                <FormItem className="flex items-center space-x-2 space-y-0">
                                                    <FormControl>
                                                    <RadioGroupItem value="good" />
                                                    </FormControl>
                                                    <FormLabel className="font-normal">Good</FormLabel>
                                                </FormItem>
                                                <FormItem className="flex items-center space-x-2 space-y-0">
                                                    <FormControl>
                                                    <RadioGroupItem value="bad" />
                                                    </FormControl>
                                                    <FormLabel className="font-normal">Bad</FormLabel>
                                                </FormItem>
                                                </RadioGroup>
                                            </FormControl>
                                            <FormMessage />
                                        </FormItem>
                                    )}
                                    />
                            </div>
                        ))}
                        <Button
                            type="button"
                            variant="outline"
                            size="sm"
                            className="w-full"
                            onClick={() => append({ id: `mech-${Date.now()}`, name: '', whatsapp: '' })}
                        >
                            <Plus className="mr-2 h-4 w-4" />
                            Add Mechanic
                        </Button>
                    </CardContent>
                </Card>
            </div>
            
             <div className="flex justify-end gap-2 sticky bottom-0 bg-background py-4">
                <Button type="button" variant="outline" onClick={() => router.back()}>
                    Cancel
                </Button>
                <Button type="submit" disabled={isSubmitting}>
                    {isSubmitting && <Loader2 className="w-4 h-4 animate-spin mr-2" />}
                    Save Workshop
                </Button>
            </div>
        </form>
      </Form>
    </div>
  );
}
