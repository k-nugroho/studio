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
import React, { useEffect, useState, useRef } from 'react';
import type { User } from '@/lib/types';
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
  const [newAvatar, setNewAvatar] = useState<string | null>(null);
  const [uploadProgress, setUploadProgress] = useState(0);
  const [uploadError, setUploadError] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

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
  
  const resetUploadState = () => {
    setIsUploading(false);
    setUploadProgress(0);
    setUploadError(null);
    if (fileInputRef.current) {
        fileInputRef.current.value = '';
    }
  }

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      handleAvatarUpload(file);
    }
  };

  const handleAvatarUpload = (file: File) => {
    if (!user || !storage) {
        const errorMsg = "Firebase Storage is not properly configured.";
        setUploadError(errorMsg);
        return;
    }

    setIsUploading(true);
    setUploadProgress(0);
    setUploadError(null);
    console.log("Starting upload for file:", file.name);

    // Simplified and more robust storage path
    const storageRef = ref(storage, `avatars/${user.uid}`);
    const uploadTask = uploadBytesResumable(storageRef, file);

    uploadTask.on('state_changed',
        (snapshot) => {
            const progress = (snapshot.bytesTransferred / snapshot.totalBytes) * 100;
            console.log('Upload is ' + progress + '% done');
            setUploadProgress(progress);
        },
        (error) => {
            let errorMessage = "An unknown error occurred during upload.";
            switch (error.code) {
                case 'storage/unauthorized':
                    errorMessage = "Permission denied. Please check your Firebase Storage security rules.";
                    break;
                case 'storage/canceled':
                    errorMessage = "Upload was canceled.";
                    break;
                default:
                    errorMessage = `An unknown error occurred: ${error.message}`;
                    break;
            }
            console.error("Upload error:", error);
            setUploadError(errorMessage);
            setIsUploading(false);
        },
        async () => {
            try {
                const downloadURL = await getDownloadURL(uploadTask.snapshot.ref);
                console.log("Upload successful, download URL:", downloadURL);
                setNewAvatar(downloadURL);
                toast({ title: "Avatar Ready", description: "Save profile to apply changes." });
            } catch(error) {
                const errorMessage = "Failed to get download URL after upload.";
                console.error(errorMessage, error);
                setUploadError(errorMessage);
            } finally {
                setIsUploading(false);
            }
        }
    );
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
                    <div className="space-y-4 text-center">
                        <Avatar className="w-24 h-24 mx-auto mb-4 border-4 border-primary/20">
                            <AvatarImage src={newAvatar || undefined} alt={form.getValues('name')} data-ai-hint={userImageHint} />
                            <AvatarFallback>{form.getValues('name')?.charAt(0)}</AvatarFallback>
                        </Avatar>
                        
                        <Input type="file" accept="image/*" ref={fileInputRef} onChange={handleFileSelect} className="hidden" />
                        
                        <Button type="button" variant="outline" onClick={() => fileInputRef.current?.click()} disabled={isUploading || !storage}>
                            <Upload className="w-4 h-4 mr-2" />
                            {isUploading ? 'Uploading...' : 'Change Avatar'}
                        </Button>
                        
                        {isUploading && (
                           <div className="px-4">
                            <Progress value={uploadProgress} className="w-full" />
                            <p className="text-xs text-muted-foreground mt-1">{Math.round(uploadProgress)}%</p>
                           </div>
                        )}
                        
                        {uploadError && (
                            <Alert variant="destructive" className="text-left mt-4">
                                <AlertCircle className="h-4 w-4" />
                                <AlertTitle>Upload Error</AlertTitle>
                                <AlertDescription>{uploadError}</AlertDescription>
                            </Alert>
                        )}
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
                        <Button type="submit" disabled={isSaving || isUploading}>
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
