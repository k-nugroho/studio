
'use client';

import { useForm } from 'react-hook-form';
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
import { ArrowLeft, Loader2, Upload, AtSign } from "lucide-react"
import { useRouter } from 'next/navigation';
import { useToast } from '@/hooks/use-toast';
import Link from 'next/link';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { placeholderImages } from '@/lib/placeholder-images';
import React, { useEffect, useState } from 'react';
import { useAuth } from '@/hooks/use-auth.tsx';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { storage } from '@/lib/firebase';
import { ref, uploadString, getDownloadURL } from 'firebase/storage';
import dynamic from 'next/dynamic';

const ImageCropper = dynamic(() => import('@/components/image-cropper'), {
  ssr: false,
  loading: () => <div className="flex justify-center items-center h-48"><Loader2 className="w-8 h-8 animate-spin text-primary" /></div>
});

const formSchema = z.object({
  name: z.string().min(2, 'Name is required'),
  username: z.string().min(3, 'Username must be at least 3 characters.').regex(/^[a-zA-Z0-9_]+$/, 'Username can only contain letters, numbers, and underscores.'),
  ridingStyle: z.enum(['Touring', 'Commuter', 'Off-road', 'Sport', 'Cruiser']),
});

export default function EditProfileClient() {
  const router = useRouter();
  const { toast } = useToast();
  const { user, isLoading: isAuthLoading, setUser } = useAuth();
  const [isSaving, setIsSaving] = useState(false);
  const [newAvatar, setNewAvatar] = useState<string | null>(null);
  const [isUploading, setIsUploading] = useState(false);
  const [isUploadDialogOpen, setIsUploadDialogOpen] = useState(false);

  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      name: '',
      username: '',
      ridingStyle: 'Touring',
    },
  });

  useEffect(() => {
    if (user) {
      form.reset({
        name: user.name,
        username: user.username || '',
        ridingStyle: user.ridingStyle as any,
      });
      setNewAvatar(user.photoURL);
    }
  }, [user, form]);
  
  const handleImageUpload = async (imageDataUrl: string) => {
    if (!storage || !user) {
        toast({
            variant: "destructive",
            title: "Upload Prerequisites Missing",
            description: "User not authenticated or storage not configured.",
        });
        return;
    }
    setIsUploading(true);
    try {
      const storageRef = ref(storage, `user-content/${user.uid}/profile-photos/avatar`);
      await uploadString(storageRef, imageDataUrl, 'data_url');
      const downloadURL = await getDownloadURL(storageRef);
      
      setNewAvatar(downloadURL);
      setIsUploadDialogOpen(false);

      toast({
        title: "Avatar Uploaded",
        description: "Your new avatar is ready. Save the form to apply changes.",
      });
    } catch (error) {
      console.error("Error uploading image:", error);
      toast({
        variant: "destructive",
        title: "Upload Failed",
        description: "There was a problem uploading your avatar.",
      });
      throw error;
    } finally {
        setIsUploading(false);
    }
  };


  async function onSubmit(values: z.infer<typeof formSchema>) {
    if (!user) {
        toast({ variant: "destructive", title: "Error", description: "User not found." });
        return;
    }
    
    setIsSaving(true);
    
    try {
      const updatedUser = { 
        ...user, 
        name: values.name,
        username: values.username,
        ridingStyle: values.ridingStyle,
        photoURL: newAvatar || user.photoURL,
      };

      await setUser(updatedUser);

      toast({ title: "Profile Updated", description: "Your profile details have been saved." });
      router.push(`/profile`);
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
                    <div className="space-y-4 text-center">
                        <Avatar className="w-24 h-24 mx-auto mb-4 border-4 border-primary/20">
                            <AvatarImage src={newAvatar || undefined} alt={form.getValues('name')} data-ai-hint={userImageHint} />
                            <AvatarFallback>{form.getValues('name')?.charAt(0)}</AvatarFallback>
                        </Avatar>
                        
                        <Dialog open={isUploadDialogOpen} onOpenChange={setIsUploadDialogOpen}>
                            <DialogTrigger asChild>
                                <Button type="button" variant="outline">
                                    <Upload className="w-4 h-4 mr-2" />
                                    Change Avatar
                                </Button>
                            </DialogTrigger>
                            <DialogContent>
                                <DialogHeader>
                                    <DialogTitle>Upload New Avatar</DialogTitle>
                                </DialogHeader>
                                <ImageCropper 
                                    onCrop={handleImageUpload}
                                    isUploading={isUploading}
                                    onUploadStart={() => setIsUploading(true)}
                                    onUploadComplete={() => setIsUploading(false)}
                                    aspect={1}
                                    circularCrop={true}
                                />
                            </DialogContent>
                        </Dialog>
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
                      name="username"
                      render={({ field }) => (
                          <FormItem>
                          <FormLabel>Username</FormLabel>
                           <div className="relative">
                               <AtSign className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                               <FormControl><Input placeholder="your_username" className="pl-8" {...field} /></FormControl>
                           </div>
                          <FormDescription>
                              This is your unique name on RouteRider.
                          </FormDescription>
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
