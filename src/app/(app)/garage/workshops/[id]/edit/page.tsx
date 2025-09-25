

'use client';

import { useFieldArray, useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { notFound, useRouter } from 'next/navigation';
import { Button } from '@/components/ui/button';
import { ArrowLeft, Plus, Trash2, User, Upload, AlertCircle, Loader2, Star, ThumbsDown } from 'lucide-react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { useToast } from '@/hooks/use-toast';
import Link from 'next/link';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import type { Workshop } from '@/lib/types';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import React, { useState, useEffect, useRef } from 'react';
import { storage, db } from '@/lib/firebase';
import { ref, uploadBytes, getDownloadURL } from 'firebase/storage';
import { doc, getDoc, setDoc } from 'firebase/firestore';
import Image from 'next/image';
import { Alert, AlertTitle, AlertDescription } from '@/components/ui/alert';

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
  photoURL: z.string().url('Must be a valid URL').optional().or(z.literal('')),
  whatsapp: z.string().optional(),
  notes: z.string().optional(),
  rating: z.enum(['favorite', 'avoid']).optional(),
  mechanics: z.array(mechanicSchema).optional(),
});

function EditWorkshopClient({ workshopId }: { workshopId: string }) {
  const router = useRouter();
  const { toast } = useToast();
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [workshop, setWorkshop] = useState<Workshop | null>(null);
  const [imagePreview, setImagePreview] = useState<string | null>(null);
  const [newImageFile, setNewImageFile] = useState<File | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {},
  });

  useEffect(() => {
    if (!db) return;
    const fetchWorkshop = async () => {
        setIsLoading(true);
        const docRef = doc(db, "workshops", workshopId);
        const docSnap = await getDoc(docRef);
        if (docSnap.exists()) {
            const data = docSnap.data() as Workshop;
            setWorkshop(data);
            form.reset(data);
            setImagePreview(data.photoURL);
        } else {
            notFound();
        }
        setIsLoading(false);
    };
    fetchWorkshop();
  }, [workshopId, form]);
  
  const { fields, append, remove } = useFieldArray({
    control: form.control,
    name: "mechanics",
  });

  const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      setNewImageFile(file);
      setImagePreview(URL.createObjectURL(file));
    }
  };

  async function onSubmit(values: z.infer<typeof formSchema>) {
    if (!db || !workshop) return;
    setIsSubmitting(true);
    let imageUrl = workshop.photoURL;
    try {
        if (newImageFile) {
            const storageRef = ref(storage, `workshop-photos/${workshopId}`);
            const snapshot = await uploadBytes(storageRef, newImageFile);
            imageUrl = await getDownloadURL(snapshot.ref);
        }

        await setDoc(doc(db, "workshops", workshopId), {
            ...values,
            photoURL: imageUrl,
        }, { merge: true });

        toast({
            title: "Workshop Updated",
            description: "The workshop details have been successfully saved.",
        });

        router.push(`/garage/workshops/${workshopId}`);
    } catch(error) {
        console.error("Error updating workshop:", error);
        toast({ variant: "destructive", title: "Update failed", description: "Could not save changes."})
    } finally {
        setIsSubmitting(false);
    }
  }

  if (isLoading) {
    return <div className="flex justify-center items-center h-64"><Loader2 className="w-8 h-8 animate-spin text-primary" /></div>;
  }

  if (!workshop) {
      notFound();
  }

  return (
    <div className="space-y-8">
      <div className="flex items-center gap-4">
        <Button variant="outline" size="icon" asChild>
          <Link href={`/garage/workshops/${workshopId}`}>
            <ArrowLeft />
          </Link>
        </Button>
        <div>
          <h1 className="text-2xl font-bold">Edit Workshop</h1>
          <p className="text-muted-foreground">{workshop.name}</p>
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
                                {imagePreview ? (
                                    <Image src={imagePreview} alt={workshop.name || "Workshop image"} fill className="object-cover rounded-md" />
                                ) : (
                                    <span className="text-sm text-muted-foreground">Workshop Image</span>
                                )}
                            </div>
                             <input
                                type="file"
                                ref={fileInputRef}
                                onChange={handleFileChange}
                                accept="image/jpeg, image/png, image/gif"
                                className="hidden"
                            />
                            <Button type="button" variant="outline" disabled={!storage} onClick={() => fileInputRef.current?.click()}>
                                <Upload className="w-4 h-4 mr-2" />
                                Upload Image
                            </Button>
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
                                    <Select onValueChange={field.onChange} value={field.value}>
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
                                        <FormLabel>WhatsApp Number</FormLabel>
                                        <FormControl><Input placeholder="e.g., 628123456789" {...field} /></FormControl>
                                        <FormMessage />
                                    </FormItem>
                                )}
                            />
                        </div>
                         <FormField
                            control={form.control}
                            name="rating"
                            render={({ field }) => (
                                <FormItem className="space-y-3">
                                    <FormLabel>Quick Tag</FormLabel>
                                    <FormControl>
                                        <RadioGroup onValueChange={field.onChange} value={field.value} className="flex gap-4 pt-2">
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
                        <FormField
                            control={form.control}
                            name="notes"
                            render={({ field }) => (
                                <FormItem>
                                    <FormLabel>Notes</FormLabel>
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
                        <CardDescription>Manage the mechanics at this workshop.</CardDescription>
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
                                                value={field.value}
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
                    {isSubmitting && <Loader2 className="w-4 h-4 mr-2 animate-spin" />}
                    Save Changes
                </Button>
            </div>
        </form>
      </Form>
    </div>
  );
}

export default function EditWorkshopPage({ params }: { params: { id: string } }) {
    const resolvedParams = React.use(params);
    return <EditWorkshopClient workshopId={resolvedParams.id} />;
}
