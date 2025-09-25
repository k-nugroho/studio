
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
import { Loader2, ArrowLeft, FileText, Image as ImageIcon, MapPin, Route, Wrench, Settings, X } from 'lucide-react';
import { useAuth } from '@/hooks/use-auth.tsx';
import { useToast } from '@/hooks/use-toast';
import { db, storage } from '@/lib/firebase';
import { addDoc, collection, serverTimestamp } from 'firebase/firestore';
import { ref, getDownloadURL, uploadBytes } from 'firebase/storage';
import type { Ride } from '@/lib/types';
import { Card, CardTitle } from '@/components/ui/card';
import Image from 'next/image';

const formSchema = z.object({
  title: z.string().optional(),
  story: z.string().optional(),
  privacy: z.enum(['private', 'followers', 'public']),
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
  
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [imagePreview, setImagePreview] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      title: '',
      story: '',
      privacy: 'private',
    },
  });

  const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      setImageFile(file);
      setImagePreview(URL.createObjectURL(file));
    }
  };

  const removeImage = () => {
    setImageFile(null);
    setImagePreview(null);
    if(fileInputRef.current) {
        fileInputRef.current.value = "";
    }
  }

  const resetComposer = () => {
    setComposerType(null);
    form.reset();
    removeImage();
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

  async function onSubmit(values: z.infer<typeof formSchema>) {
    if (!user) {
      toast({ variant: 'destructive', title: 'Not Authenticated' });
      return;
    }
    
    setIsSubmitting(true);
    
    let caption = '';
    let mediaURL = '';

    try {
        if (composerType === 'Media') {
            if (!imageFile) {
                toast({ variant: 'destructive', title: 'No Image Selected', description: 'Please upload an image for your media post.'});
                setIsSubmitting(false);
                return;
            }
            // Upload image first
            const storageRef = ref(storage, `story-media/${user.uid}/${ride.id}/${Date.now()}-${imageFile.name}`);
            const uploadTask = await uploadBytes(storageRef, imageFile);
            mediaURL = await getDownloadURL(uploadTask.ref);
            caption = values.title || '';
        } else { // Note type
            caption = values.story || '';
        }

        if (!caption && !mediaURL) {
            toast({ variant: 'destructive', title: 'Content is empty', description: 'Please write a caption or upload an image.' });
            setIsSubmitting(false);
            return;
        }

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

        if (mediaURL) {
            postData.mediaURL = mediaURL;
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
                    {!imagePreview ? (
                        <div
                            className="flex flex-col items-center justify-center p-6 border-2 border-dashed rounded-lg cursor-pointer hover:bg-muted"
                            onClick={() => fileInputRef.current?.click()}
                        >
                            <ImageIcon className="w-10 h-10 text-muted-foreground mb-2" />
                            <p className="text-sm text-muted-foreground">Click to upload an image</p>
                            <Input 
                                type="file" 
                                ref={fileInputRef} 
                                className="hidden" 
                                accept="image/jpeg, image/png, image/gif"
                                onChange={handleFileChange}
                            />
                        </div>
                    ) : (
                        <div className="relative">
                            <Image src={imagePreview} alt="Image preview" width={500} height={300} className="rounded-lg object-cover w-full h-auto" />
                            <Button
                                type="button"
                                variant="destructive"
                                size="icon"
                                className="absolute top-2 right-2 h-7 w-7"
                                onClick={removeImage}
                            >
                                <X className="h-4 w-4" />
                            </Button>
                        </div>
                    )}
                  </FormControl>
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
              <Button type="submit" disabled={isSubmitting}>
                {isSubmitting && <Loader2 className="w-4 h-4 mr-2 animate-spin" />}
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

    