
'use client';

import React, { useState, useRef } from 'react';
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
import { Textarea } from '@/components/ui/textarea';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetDescription,
  SheetFooter,
  SheetClose,
  SheetTrigger,
} from '@/components/ui/sheet';
import { Loader2, ArrowLeft, FileText, Image as ImageIcon, MapPin, Route, Wrench, Settings, Upload } from 'lucide-react';
import { useAuth } from '@/hooks/use-auth.tsx';
import { useToast } from '@/hooks/use-toast';
import { db, storage } from '@/lib/firebase';
import { addDoc, collection, serverTimestamp } from 'firebase/firestore';
import { ref, getDownloadURL, uploadString } from 'firebase/storage';
import type { Ride } from '@/lib/types';
import { Card, CardTitle } from '@/components/ui/card';
import Image from 'next/image';
import dynamic from 'next/dynamic';

const ImageCropper = dynamic(() => import('@/components/image-cropper'), {
  ssr: false,
  loading: () => <div className="flex justify-center items-center h-48"><Loader2 className="w-8 h-8 animate-spin text-primary" /></div>
});

const formSchema = z.object({
  title: z.string().optional(),
  story: z.string().optional(),
  privacy: z.enum(['private', 'followers', 'public']),
  mediaUrl: z.string().optional(),
});

const blockTypes = [
    { type: 'Note', icon: FileText, description: "Jot down a quick thought or memory." },
    { type: 'Media', icon: ImageIcon, description: "Share photos or videos from your ride." },
    { type: 'Maintenance', icon: Wrench, description: "Log a service or repair you performed." },
    { type: 'Mod', icon: Settings, description: "Show off a new part you've installed." },
    { type: 'Trip', icon: Route, description: "Record stats from a completed ride." },
    { type: 'Spot', icon: MapPin, description: "Save a point of interest you discovered." },
];

interface AddStoryBlockSheetProps {
  ride: Ride;
  children: React.ReactNode;
}

export function AddStoryBlockSheet({ ride, children }: AddStoryBlockSheetProps) {
  const [open, setOpen] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [composerType, setComposerType] = useState<string | null>(null);
  const { user } = useAuth();
  const { toast } = useToast();
  
  const [imagePreview, setImagePreview] = useState<string | null>(null);
  const [isUploading, setIsUploading] = useState(false);

  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      title: '',
      story: '',
      privacy: 'private',
      mediaUrl: '',
    },
  });

  const resetComposer = () => {
    setComposerType(null);
    form.reset();
    setImagePreview(null);
    setIsUploading(false);
  }

  const handleOpenChange = (isOpen: boolean) => {
    setOpen(isOpen);
    if (!isOpen) {
      setTimeout(resetComposer, 300);
    }
  }

  const handleBlockTypeSelect = (type: string) => {
    if (type === 'Note' || type === 'Media') {
        setComposerType(type);
    } else {
        toast({ title: "Coming Soon!", description: `The "${type}" block type is under construction.` });
    }
  }

  const handleImageUpload = async (imageDataUrl: string) => {
    if (!user) {
      toast({ variant: "destructive", title: "Authentication Error", description: "You must be logged in to upload an image." });
      return;
    }
    setIsUploading(true);
    try {
      const storageRef = ref(storage, `story-media/${user.uid}/${ride.id}/${Date.now()}`);
      await uploadString(storageRef, imageDataUrl, 'data_url');
      const downloadURL = await getDownloadURL(storageRef);
      setImagePreview(downloadURL);
      form.setValue('mediaUrl', downloadURL); // Set value in form state
      toast({ title: "Image ready", description: "The image has been prepared for your post." });
    } catch (error) {
      console.error('Error uploading image:', error);
      toast({ variant: "destructive", title: "Upload Failed" });
    } finally {
      setIsUploading(false);
    }
  };


  async function onSubmit(values: z.infer<typeof formSchema>) {
    if (!user) {
      toast({ variant: 'destructive', title: 'Not Authenticated' });
      return;
    }
    
    if (composerType === 'Media' && !values.mediaUrl) {
        toast({ variant: 'destructive', title: 'No Image Selected', description: 'Please upload an image for your media post.'});
        return;
    }
    
    setIsSubmitting(true);
    
    let caption = '';
    if (composerType === 'Note') {
      caption = values.story || '';
    } else if (composerType === 'Media') {
      caption = values.title || '';
    }

    if (!caption && !values.mediaUrl) {
        toast({ variant: 'destructive', title: 'Content is empty', description: 'Please write a caption or upload an image.' });
        setIsSubmitting(false);
        return;
    }

    try {
      const postData: any = {
        author: {
          uid: user.uid,
          name: user.name,
          username: user.username,
          photoURL: user.photoURL,
        },
        rideId: ride.id,
        caption: caption,
        type: composerType === 'Media' ? 'photo' : 'text',
        privacy: values.privacy,
        createdAt: serverTimestamp(),
        lastActivityAt: serverTimestamp(),
        likeCount: 0,
        commentCount: 0,
      };

      if (composerType === 'Media' && values.mediaUrl) {
          postData.mediaURL = values.mediaUrl;
      }

      await addDoc(collection(db, 'adventurePosts'), postData);
      toast({ title: 'Story Updated!', description: 'Your new entry has been added.' });
      handleOpenChange(false);
    } catch (error) {
      console.error('Error adding story block:', error);
      toast({ variant: 'destructive', title: 'Error', description: 'Could not save your story entry.' });
    } finally {
      setIsSubmitting(false);
    }
  }
  
  const ComposerView = () => (
     <Form {...form}>
        <form onSubmit={form.handleSubmit(onSubmit)} className="h-full flex flex-col">
            <SheetHeader className="p-6">
              <div className="flex items-center gap-4">
                  <Button variant="ghost" size="icon" onClick={resetComposer} className="flex-shrink-0">
                      <ArrowLeft className="w-5 h-5"/>
                  </Button>
                  <div>
                    <SheetTitle>Add a {composerType}</SheetTitle>
                    <SheetDescription>
                        Share a new entry for your {ride.name}.
                    </SheetDescription>
                  </div>
              </div>
            </SheetHeader>
            <div className="space-y-6 px-6 pb-6 flex-grow overflow-y-auto">
              
              {composerType === 'Media' && (
                <FormItem>
                  <FormLabel>Media</FormLabel>
                  <FormControl>
                     <ImageCropper 
                        onCrop={handleImageUpload}
                        isUploading={isUploading}
                        aspect={16/9}
                      />
                  </FormControl>
                  {imagePreview && (
                    <div className="relative mt-4 aspect-video w-full rounded-md overflow-hidden border">
                       <Image src={imagePreview} alt="Image preview" fill className="object-cover"/>
                    </div>
                  )}
                </FormItem>
              )}
              
              {composerType === 'Media' && (
                <FormField
                    control={form.control}
                    name="title"
                    render={({ field }) => (
                    <FormItem>
                        <FormLabel>Caption</FormLabel>
                        <FormControl>
                        <Input placeholder="e.g., 'The view from the top!'" {...field} />
                        </FormControl>
                        <FormMessage />
                    </FormItem>
                    )}
                />
              )}

              {composerType === 'Note' && (
                <FormField
                    control={form.control}
                    name="story"
                    render={({ field }) => (
                    <FormItem>
                        <FormLabel>Note</FormLabel>
                        <FormControl>
                        <Textarea
                            placeholder="Write down the details of your note..."
                            className="resize-none"
                            rows={5}
                            {...field}
                        />
                        </FormControl>
                        <FormMessage />
                    </FormItem>
                    )}
                />
              )}
              <FormField
                control={form.control}
                name="privacy"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Visibility</FormLabel>
                    <Select onValueChange={field.onChange} defaultValue={field.value}>
                      <FormControl>
                        <SelectTrigger>
                          <SelectValue placeholder="Select who can see this" />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        <SelectItem value="private">Private (Only Me)</SelectItem>
                        <SelectItem value="followers">Followers</SelectItem>
                        <SelectItem value="public">Public</SelectItem>
                      </SelectContent>
                    </Select>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>
            <SheetFooter className="p-6 bg-muted/50">
              <SheetClose asChild>
                <Button type="button" variant="outline">
                  Cancel
                </Button>
              </SheetClose>
              <Button type="submit" disabled={isSubmitting || isUploading}>
                {(isSubmitting || isUploading) && <Loader2 className="w-4 h-4 mr-2 animate-spin" />}
                Save {composerType}
              </Button>
            </SheetFooter>
          </form>
     </Form>
  );
  
  const BlockPickerView = () => (
    <>
        <SheetHeader className="p-6">
            <SheetTitle>Add to Your Story</SheetTitle>
            <SheetDescription>What kind of entry do you want to add for {ride.name}?</SheetDescription>
        </SheetHeader>
        <div className="grid grid-cols-2 gap-4 p-6 pt-0">
            {blockTypes.map(({type, icon: Icon, description}) => (
                <Card 
                    key={type} 
                    onClick={() => handleBlockTypeSelect(type)}
                    className="flex flex-col items-center justify-center text-center p-4 hover:bg-accent hover:text-accent-foreground transition-colors cursor-pointer"
                >
                    <Icon className="w-8 h-8 mb-2" />
                    <CardTitle className="text-base">{type}</CardTitle>
                </Card>
            ))}
        </div>
    </>
  );


  return (
    <Sheet open={open} onOpenChange={handleOpenChange}>
      <SheetTrigger asChild>
        {children}
      </SheetTrigger>
      <SheetContent side="bottom" className="p-0 h-full max-h-[90dvh] flex flex-col">
        {composerType ? <ComposerView /> : <BlockPickerView />}
      </SheetContent>
    </Sheet>
  );
}
