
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
import { users } from '@/lib/data';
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
import { ref, uploadString, getDownloadURL } from 'firebase/storage';
import { doc, updateDoc } from 'firebase/firestore';
import { useAuth } from '@/hooks/use-auth';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';


const formSchema = z.object({
  name: z.string().min(2, 'Name is required'),
  ridingStyle: z.enum(['Touring', 'Commuter', 'Off-road', 'Sport', 'Cruiser']),
});

export default function EditProfilePage() {
  const router = useRouter();
  const { toast } = useToast();
  const { user, isLoading: isAuthLoading } = useAuth();
  const [isUploading, setIsUploading] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [open, setOpen] = useState(false);
  const [newAvatar, setNewAvatar] = useState<string | null>(null);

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

  const handleAvatarUpload = async (imageDataUrl: string) => {
    if (!user) return;
    if (!storage) {
        toast({
            variant: "destructive",
            title: "Storage Not Configured",
            description: "Firebase Storage is not properly configured. Please check your environment variables.",
        });
        return;
    }

    try {
      const storageRef = ref(storage, `avatars/${user.uid}-${Date.now()}`);
      await uploadString(storageRef, imageDataUrl, 'data_url');
      const downloadURL = await getDownloadURL(storageRef);
      
      setNewAvatar(downloadURL);
      
      const userIndex = users.findIndex(u => u.uid === user.uid);
      if (userIndex !== -1) {
          const updatedUser = { 
              ...users[userIndex], 
              photoURL: downloadURL,
          };
          users[userIndex] = updatedUser;
          if (typeof window !== 'undefined') {
              localStorage.setItem('currentUser', JSON.stringify(updatedUser));
          }
      }
      
      setOpen(false);

      toast({
        title: "Avatar Updated",
        description: "Your new avatar is ready. Save your profile to apply changes.",
      });
    } catch (error) {
      console.error("Error uploading image:", error);
      toast({
        variant: "destructive",
        title: "Upload Failed",
        description: "There was a problem uploading your new avatar. Check the console for details.",
      });
      // Re-throw the error so the ImageCropper's finally block is aware of it
      throw error;
    }
  };


  async function onSubmit(values: z.infer<typeof formSchema>) {
    if (!user || !db) {
        toast({
            variant: "destructive",
            title: "Error",
            description: "User not found or database not available.",
        });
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

        // Also update local mock data for immediate UI consistency
        const userIndex = users.findIndex(u => u.uid === user.uid);
        if (userIndex !== -1) {
            const updatedUser = { 
                ...users[userIndex], 
                ...values,
                photoURL: newAvatar || user.photoURL,
            };
            users[userIndex] = updatedUser;
            localStorage.setItem('currentUser', JSON.stringify(updatedUser));
        }

        toast({
            title: "Profile Updated",
            description: "Your profile details have been saved.",
        });
        router.push(`/profile`);
        router.refresh();

    } catch(error) {
        console.error("Error saving profile:", error);
        toast({
            variant: "destructive",
            title: "Save Failed",
            description: "Could not save your profile. Please check permissions and try again.",
        });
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
                <CardDescription>
                    Keep your profile details up to date.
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
                             <Dialog open={open} onOpenChange={setOpen}>
                                <DialogTrigger asChild>
                                    <Button size="icon" className="absolute bottom-4 right-0 rounded-full" disabled={!storage}>
                                        <Upload className="w-4 h-4" />
                                    </Button>
                                </DialogTrigger>
                                <DialogContent>
                                    <DialogHeader>
                                        <DialogTitle>Upload New Avatar</DialogTitle>
                                    </DialogHeader>
                                    <ImageCropper 
                                        onCrop={handleAvatarUpload}
                                        isUploading={isUploading}
                                        onUploadStart={() => setIsUploading(true)}
                                        onUploadComplete={() => setIsUploading(false)}
                                    />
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
                        <FormControl>
                            <Input placeholder="Your Name" {...field} />
                        </FormControl>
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
                            <Select
                                onValueChange={field.onChange}
                                value={field.value}
                            >
                                <FormControl>
                                <SelectTrigger>
                                    <SelectValue placeholder="Select your riding style" />
                                </SelectTrigger>
                                </FormControl>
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
