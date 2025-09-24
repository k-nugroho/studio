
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
import { storage, db } from '@/lib/firebase';
import { ref, uploadBytesResumable, getDownloadURL } from 'firebase/storage';
import { useAuth } from '@/hooks/use-auth';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { Progress } from '@/components/ui/progress';
import { users } from '@/lib/data';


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
    // This functionality is currently under review.
    setUploadError("File upload is temporarily disabled pending fixes. You can still save other profile data.");
    console.log("File upload initiated but is disabled.");
  };


  async function onSubmit(values: z.infer<typeof formSchema>) {
    if (!user) {
        toast({ variant: "destructive", title: "Error", description: "User not found." });
        return;
    }
    
    setIsSaving(true);
    
    // Simulate a network delay
    await new Promise(resolve => setTimeout(resolve, 1000));

    try {
      const updatedUser = { 
        ...user, 
        name: values.name,
        ridingStyle: values.ridingStyle,
        photoURL: newAvatar || user.photoURL,
      };

      // Call the setUser function from our hook to update the state everywhere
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
                    <div className="space-y-4 text-center">
                        <Avatar className="w-24 h-24 mx-auto mb-4 border-4 border-primary/20">
                            <AvatarImage src={newAvatar || undefined} alt={form.getValues('name')} data-ai-hint={userImageHint} />
                            <AvatarFallback>{form.getValues('name')?.charAt(0)}</AvatarFallback>
                        </Avatar>
                        
                        <Input type="file" accept="image/*" ref={fileInputRef} onChange={handleFileSelect} className="hidden" />
                        
                        <Button type="button" variant="outline" onClick={() => fileInputRef.current?.click()} disabled={true}>
                            <Upload className="w-4 h-4 mr-2" />
                            Change Avatar (Disabled)
                        </Button>
                        
                        {uploadError && (
                            <Alert variant="destructive" className="text-left mt-4">
                                <AlertCircle className="h-4 w-4" />
                                <AlertTitle>Upload Notice</AlertTitle>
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
