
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
import { ArrowLeft, Loader2, Upload, AlertCircle } from "lucide-react"
import { useRouter } from 'next/navigation';
import { useToast } from '@/hooks/use-toast';
import Link from 'next/link';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { placeholderImages } from '@/lib/placeholder-images';
import { useEffect, useState } from 'react';
import type { User } from '@/lib/types';
import ImageCropper from '@/components/image-cropper';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { storage, db } from '@/lib/firebase';
import { ref, uploadBytesResumable, getDownloadURL } from 'firebase/storage';
import { doc, updateDoc } from 'firebase/firestore';
import { useAuth } from '@/hooks/use-auth';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { Progress } from '@/components/ui/progress';


const formSchema = z.object({
  name: z.string().min(2, 'Name is required'),
  ridingStyle: z.enum(['Touring', 'Commuter', 'Off-road', 'Sport', 'Cruiser']),
});

export default function EditProfilePage() {
  const router = useRouter();
  const { toast } = useToast();
  const { user, isLoading: isAuthLoading, setUser } = useAuth();
  const [isUploading, setIsUploading] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [open, setOpen] = useState(false);
  const [newAvatar, setNewAvatar] = useState<string | null>(null);

  const [uploadProgress, setUploadProgress] = useState(0);
  const [uploadError, setUploadError] = useState<string | null>(null);

  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      name: '',
    },
  });

  useEffect(() => {
    if (user) {
      form.reset({
        name: user.name,
        ridingStyle: user.ridingStyle as any,
      });
      setNewAvatar(user.photoURL);
    }
  }, [user, form]);

  const handleAvatarUpload = (imageDataUrl: string): Promise<void> => {
    console.log("Step 1: handleAvatarUpload started.");
    return new Promise((resolve, reject) => {
        if (!user || !storage) {
            const errorMsg = "Firebase Storage is not properly configured.";
            console.error("Upload Error:", errorMsg);
            setUploadError(errorMsg);
            toast({ variant: "destructive", title: "Storage Not Configured", description: errorMsg });
            setIsUploading(false);
            reject(new Error(errorMsg));
            return;
        }

        const storageRef = ref(storage, `avatars/${user.uid}-${Date.now()}`);
        
        // Convert base64 to blob
        const byteCharacters = atob(imageDataUrl.split(',')[1]);
        const byteNumbers = new Array(byteCharacters.length);
        for (let i = 0; i < byteCharacters.length; i++) {
            byteNumbers[i] = byteCharacters.charCodeAt(i);
        }
        const byteArray = new Uint8Array(byteNumbers);
        const blob = new Blob([byteArray], { type: 'image/jpeg' });
        
        const uploadTask = uploadBytesResumable(storageRef, blob);
        console.log("Step 2: Upload task created.");

        uploadTask.on('state_changed',
            (snapshot) => {
                const progress = (snapshot.bytesTransferred / snapshot.totalBytes) * 100;
                console.log(`Step 3: Upload is ${progress}% done`);
                setUploadProgress(progress);
            },
            (error) => {
                console.error("Step 4 (Error): Firebase upload error occurred.", error);
                const errorMsg = `Upload failed: ${error.message}. Please check storage rules in Firebase.`;
                setUploadError(errorMsg);
                toast({ variant: "destructive", title: "Upload Failed", description: errorMsg });
                setIsUploading(false);
                setUploadProgress(0);
                reject(error);
            },
            async () => {
                try {
                    console.log("Step 4 (Success): Upload completed.");
                    const downloadURL = await getDownloadURL(uploadTask.snapshot.ref);
                    console.log("Step 5: Got download URL:", downloadURL);
                    setNewAvatar(downloadURL);

                    if (user) {
                        const updatedUser = { ...user, photoURL: downloadURL };
                        setUser(updatedUser); // This will update auth context and localStorage
                        console.log("Step 6: User state updated in context.");
                    }
                    
                    toast({ title: "Avatar Ready", description: "Save profile to apply changes." });
                    setIsUploading(false);
                    setOpen(false); // Close dialog on success
                    resolve();
                } catch(error) {
                    const errorMsg = "Failed to get download URL.";
                    console.error("Step 5 (Error):", errorMsg, error);
                    setUploadError(errorMsg);
                    toast({ variant: "destructive", title: "Error", description: errorMsg });
                    setIsUploading(false);
                    setUploadProgress(0);
                    reject(error as Error);
                }
            }
        );
    });
  };

  async function onSubmit(values: z.infer<typeof formSchema>) {
    if (!user || !db) {
        toast({ variant: "destructive", title: "Error", description: "User not found or database not available." });
        return;
    }
    
    setIsSaving(true);
    try {
        const userDocRef = doc(db, 'users', user.uid);
        await updateDoc(userDocRef, {
            name: values.name,
            ridingStyle: values.ridingStyle,
            photoURL: newAvatar || user.photoURL,
        });

        const updatedUser = { ...user, ...values, photoURL: newAvatar || user.photoURL };
        setUser(updatedUser);

        toast({ title: "Profile Updated", description: "Your profile details have been saved." });
        router.push(`/profile`);
        router.refresh();
    } catch(error) {
        console.error("Error saving profile:", error);
        toast({ variant: "destructive", title: "Save Failed", description: "Could not save your profile." });
    } finally {
        setIsSaving(false);
    }
  }
  
  if (isAuthLoading || !user) {
    return (
        <div className="flex justify-center items-center h-full">
            <Loader2 className="w-8 h-8 animate-spin text-primary" />
        </div>
    );
  }

  const userImageHint = placeholderImages.find(p => p.imageUrl === user.photoURL)?.imageHint || 'profile person';

  const resetUploadState = () => {
    setIsUploading(false);
    setUploadProgress(0);
    setUploadError(null);
  };

  return (
    <div className="space-y-8">
        <div className="flex items-center gap-4">
             <Button variant="outline" size="icon" asChild>
                <Link href="/profile">
                    <ArrowLeft />
                </Link>
            </Button>
            <h1 className="text-2xl font-bold">Edit Profile</h1>
        </div>
        <Card className="max-w-2xl mx-auto">
            <CardHeader>
                <CardTitle>Update Your Information</CardTitle>
                <CardDescription>Keep your profile details up to date.</CardDescription>
            </CardHeader>
            <CardContent>
                <Form {...form}>
                <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-8">
                    {!storage && (
                      <Alert variant="destructive">
                          <AlertCircle className="h-4 w-4" />
                          <AlertTitle>Image Upload Disabled</AlertTitle>
                          <AlertDescription>
                              To change your profile picture, please set the <code>NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET</code> environment variable.
                          </AlertDescription>
                      </Alert>
                    )}
                    <div className="flex justify-center">
                        <div className="relative">
                            <Avatar className="w-24 h-24 mx-auto mb-4 border-4 border-primary/20">
                                <AvatarImage src={newAvatar || undefined} alt={form.getValues('name')} data-ai-hint={userImageHint} />
                                <AvatarFallback>{form.getValues('name')?.charAt(0)}</AvatarFallback>
                            </Avatar>
                             <Dialog open={open} onOpenChange={(isOpen) => { if (!isOpen) resetUploadState(); setOpen(isOpen); }}>
                                <DialogTrigger asChild>
                                    <Button size="icon" className="absolute bottom-4 right-0 rounded-full" disabled={!storage}>
                                        <Upload className="w-4 h-4" />
                                    </Button>
                                </DialogTrigger>
                                <DialogContent>
                                    <DialogHeader><DialogTitle>Upload New Avatar</DialogTitle></DialogHeader>
                                    <div className="space-y-4">
                                      <ImageCropper 
                                          onCrop={handleAvatarUpload}
                                          isUploading={isUploading}
                                          onUploadStart={() => { setIsUploading(true); setUploadError(null); setUploadProgress(0); }}
                                          onUploadComplete={() => { /* Handled in promise */ }}
                                      />
                                      {isUploading && <Progress value={uploadProgress} className="w-full" />}
                                      {uploadError && (
                                          <Alert variant="destructive">
                                              <AlertCircle className="h-4 w-4" />
                                              <AlertTitle>Upload Error</AlertTitle>
                                              <AlertDescription>{uploadError}</AlertDescription>
                                          </Alert>
                                      )}
                                    </div>
                                </DialogContent>
                            </Dialog>
                        </div>
                    </div>

                    <FormField
                    control={form.control}
                    name="name"
                    render={({ field }) => (
                        <FormItem>
                        <FormLabel>Name</FormLabel>
                        <FormControl><Input placeholder="Your Name" {...field} /></FormControl>
                        <FormMessage />
                        </FormItem>
                    )}
                    />
                    
                    <FormField
                        control={form.control}
                        name="ridingStyle"
                        render={({ field }) => (
                            <FormItem>
                            <FormLabel>Riding Style</FormLabel>
                            <Select onValueChange={field.onChange} value={field.value}>
                                <FormControl><SelectTrigger><SelectValue placeholder="Select your riding style" /></SelectTrigger></FormControl>
                                <SelectContent>
                                <SelectItem value="Touring">Touring</SelectItem>
                                <SelectItem value="Commuter">Commuter</SelectItem>
                                <SelectItem value="Off-road">Off-road</SelectItem>
                                <SelectItem value="Sport">Sport</SelectItem>
                                <SelectItem value="Cruiser">Cruiser</SelectItem>
                                </SelectContent>
                            </Select>
                            <FormMessage />
                            </FormItem>
                        )}
                    />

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

    