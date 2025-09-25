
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
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { ArrowLeft, Loader2, Upload } from 'lucide-react';
import { useRouter, useParams, notFound } from 'next/navigation';
import { useToast } from '@/hooks/use-toast';
import Link from 'next/link';
import { Textarea } from '@/components/ui/textarea';
import React, { useState, useEffect } from 'react';
import { storage, db } from '@/lib/firebase';
import { ref, uploadString, getDownloadURL } from 'firebase/storage';
import { doc, getDoc, updateDoc } from 'firebase/firestore';
import Image from 'next/image';
import { useAuth } from '@/hooks/use-auth.tsx';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import dynamic from 'next/dynamic';
import type { MoodboardItem } from '@/lib/types';

const ImageCropper = dynamic(() => import('@/components/image-cropper'), {
  ssr: false,
  loading: () => <div className="flex justify-center items-center h-48"><Loader2 className="w-8 h-8 animate-spin text-primary" /></div>
});

const formSchema = z.object({
  description: z.string().min(3, 'Description must be at least 3 characters.'),
});

export default function EditMoodboardItemPage() {
  const router = useRouter();
  const params = useParams();
  const { toast } = useToast();
  const { user, isLoading: isAuthLoading } = useAuth();
  
  const [item, setItem] = useState<MoodboardItem | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [imagePreview, setImagePreview] = useState<string | null>(null);
  const [croppedImage, setCroppedImage] = useState<string | null>(null);
  const [openCropDialog, setOpenCropDialog] = useState(false);

  const itemId = params.id as string;

  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      description: '',
    },
  });

  useEffect(() => {
    if (!itemId) return;
    setIsLoading(true);
    getDoc(doc(db, 'moodboardItems', itemId)).then(docSnap => {
        if (docSnap.exists()) {
            const data = { id: docSnap.id, ...docSnap.data() } as MoodboardItem;
            setItem(data);
            form.reset({ description: data.description });
            setImagePreview(data.imageUrl);
        }
        setIsLoading(false);
    });
  }, [itemId, form]);

  const handleCrop = (imageDataUrl: string) => {
    setCroppedImage(imageDataUrl);
    setImagePreview(imageDataUrl);
    setOpenCropDialog(false);
  };

  async function onSubmit(values: z.infer<typeof formSchema>) {
    if (!user || !item) return;
    
    setIsSubmitting(true);
    let finalImageUrl = item.imageUrl;

    try {
        if (croppedImage) {
            const storageRef = ref(storage, `moodboard-items/${user.uid}/${item.id}`);
            await uploadString(storageRef, croppedImage, 'data_url');
            finalImageUrl = await getDownloadURL(storageRef);
        }

        await updateDoc(doc(db, 'moodboardItems', item.id), {
            description: values.description,
            imageUrl: finalImageUrl,
        });
        toast({ title: "Pin Updated", description: "Your pin has been updated." });
        router.push('/garage/corner/moodboard');
    } catch (error) {
        console.error("Error updating moodboard item:", error);
        toast({ variant: 'destructive', title: 'Error', description: 'Could not update the pin.' });
    } finally {
        setIsSubmitting(false);
    }
  }

  if (isLoading || isAuthLoading) {
      return <div className="flex justify-center items-center h-64"><Loader2 className="w-8 h-8 animate-spin" /></div>
  }

  if (!item) {
      notFound();
  }

  return (
    <div className="space-y-8">
        <div className="flex items-center gap-4">
            <Button variant="outline" size="icon" asChild>
                <Link href="/garage/corner/moodboard"><ArrowLeft /></Link>
            </Button>
            <div>
                <h1 className="text-2xl font-bold">Edit Pin</h1>
                <p className="text-muted-foreground">Update your idea or inspiration.</p>
            </div>
        </div>
        <Card>
            <CardHeader>
                <CardTitle>Edit Pin Details</CardTitle>
            </CardHeader>
            <CardContent>
                <Form {...form}>
                    <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-8">
                        <div className="flex flex-col items-center gap-4">
                            <div className="relative w-full aspect-square max-w-sm rounded-md bg-muted flex items-center justify-center overflow-hidden">
                                {imagePreview ? (
                                    <Image src={imagePreview} alt="Image preview" fill className="object-cover" />
                                ) : (
                                    <span className="text-xs text-muted-foreground">Image</span>
                                )}
                            </div>
                            <Dialog open={openCropDialog} onOpenChange={setOpenCropDialog}>
                                <DialogTrigger asChild>
                                    <Button type="button" variant="outline"><Upload className="w-4 h-4 mr-2" /> Change Image</Button>
                                </DialogTrigger>
                                <DialogContent>
                                    <DialogHeader><DialogTitle>Crop Image</DialogTitle></DialogHeader>
                                    <ImageCropper onCrop={handleCrop} aspect={1} />
                                </DialogContent>
                            </Dialog>
                        </div>
                        <FormField
                            control={form.control}
                            name="description"
                            render={({ field }) => (
                                <FormItem>
                                    <FormLabel>Description</FormLabel>
                                    <FormControl>
                                        <Textarea placeholder="What's this about? Add a note..." {...field} />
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
  );
}
