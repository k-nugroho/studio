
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
import { useRouter } from 'next/navigation';
import { useToast } from '@/hooks/use-toast';
import Link from 'next/link';
import { Textarea } from '@/components/ui/textarea';
import React, { useState } from 'react';
import { storage, db } from '@/lib/firebase';
import { ref, uploadString, getDownloadURL } from 'firebase/storage';
import { addDoc, collection, serverTimestamp } from 'firebase/firestore';
import Image from 'next/image';
import { useAuth } from '@/hooks/use-auth.tsx';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import dynamic from 'next/dynamic';

const ImageCropper = dynamic(() => import('@/components/image-cropper'), {
  ssr: false,
  loading: () => <div className="flex justify-center items-center h-48"><Loader2 className="w-8 h-8 animate-spin text-primary" /></div>
});

const formSchema = z.object({
  description: z.string().min(3, 'Description must be at least 3 characters.'),
});

export default function AddMoodboardItemPage() {
  const router = useRouter();
  const { toast } = useToast();
  const { user, isLoading: isAuthLoading } = useAuth();
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [imagePreview, setImagePreview] = useState<string | null>(null);
  const [croppedImage, setCroppedImage] = useState<string | null>(null);
  const [openCropDialog, setOpenCropDialog] = useState(false);

  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      description: '',
    },
  });

  const handleCrop = (imageDataUrl: string) => {
    setCroppedImage(imageDataUrl);
    setImagePreview(imageDataUrl);
    setOpenCropDialog(false);
  };

  async function onSubmit(values: z.infer<typeof formSchema>) {
    if (!user) return;
    if (!croppedImage) {
        toast({ variant: 'destructive', title: 'Image Required', description: 'Please upload and crop an image for your pin.' });
        return;
    }
    setIsSubmitting(true);
    try {
        const storageRef = ref(storage, `moodboard-items/${user.uid}/${Date.now()}`);
        await uploadString(storageRef, croppedImage, 'data_url');
        const imageUrl = await getDownloadURL(storageRef);

        await addDoc(collection(db, 'moodboardItems'), {
            ownerId: user.uid,
            description: values.description,
            imageUrl: imageUrl,
            createdAt: serverTimestamp(),
        });
        toast({ title: "Pin Added", description: "Your new inspiration has been added to the moodboard." });
        router.push('/garage/corner/moodboard');
    } catch (error) {
        console.error("Error adding moodboard item:", error);
        toast({ variant: 'destructive', title: 'Error', description: 'Could not add the pin.' });
    } finally {
        setIsSubmitting(false);
    }
  }

  if (isAuthLoading) {
      return <div className="flex justify-center items-center h-64"><Loader2 className="w-8 h-8 animate-spin" /></div>
  }

  return (
    <div className="space-y-8">
        <div className="flex items-center gap-4">
            <Button variant="outline" size="icon" asChild>
                <Link href="/garage/corner/moodboard"><ArrowLeft /></Link>
            </Button>
            <div>
                <h1 className="text-2xl font-bold">Add to Moodboard</h1>
                <p className="text-muted-foreground">Pin a new idea or inspiration.</p>
            </div>
        </div>
        <Card>
            <CardHeader>
                <CardTitle>New Pin</CardTitle>
            </CardHeader>
            <CardContent>
                <Form {...form}>
                    <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-8">
                        <div className="flex flex-col items-center gap-4">
                            <div className="relative w-full aspect-square max-w-sm rounded-md bg-muted flex items-center justify-center overflow-hidden">
                                {imagePreview ? (
                                    <Image src={imagePreview} alt="Image preview" fill className="object-cover" />
                                ) : (
                                    <span className="text-xs text-muted-foreground">Upload an Image</span>
                                )}
                            </div>
                            <Dialog open={openCropDialog} onOpenChange={setOpenCropDialog}>
                                <DialogTrigger asChild>
                                    <Button type="button" variant="outline"><Upload className="w-4 h-4 mr-2" /> Upload Image</Button>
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
                                Save Pin
                            </Button>
                        </div>
                    </form>
                </Form>
            </CardContent>
        </Card>
    </div>
  );
}
