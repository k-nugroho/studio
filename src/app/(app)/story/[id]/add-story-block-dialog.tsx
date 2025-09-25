
'use client';

import React, { useState, useEffect, useMemo } from 'react';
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
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
  DialogClose,
  DialogTrigger,
} from '@/components/ui/dialog';
import { Loader2, ArrowLeft, FileText, Image as ImageIcon, MapPin, Route, Wrench, Settings, X, Plus } from 'lucide-react';
import { useAuth } from '@/hooks/use-auth.tsx';
import { useToast } from '@/hooks/use-toast';
import { db, storage } from '@/lib/firebase';
import { addDoc, collection, serverTimestamp } from 'firebase/firestore';
import type { Ride, Maintenance, Customization } from '@/lib/types';
import { Card, CardTitle, CardDescription } from '@/components/ui/card';
import Image from 'next/image';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import Link from 'next/link';
import FormattedDate from '@/components/FormattedDate';

const ImageCropper = React.lazy(() => import('@/components/image-cropper'));

const formSchema = z.object({
  title: z.string().optional(),
  story: z.string().optional(),
  privacy: z.enum(['private', 'followers', 'public']),
  mediaUrl: z.string().optional(),
  itemId: z.string().optional(), // For maintenance or customization ID
});

const blockTypes = [
    { type: 'Note', icon: FileText, description: "Jot down a quick thought or memory." },
    { type: 'Media', icon: ImageIcon, description: "Share photos or videos from your ride." },
    { type: 'Maintenance', icon: Wrench, description: "Log a service or repair you performed." },
    { type: 'Mod', icon: Settings, description: "Show off a new part you've installed." },
    { type: 'Trip', icon: Route, description: "Record stats from a completed ride." },
    { type: 'Spot', icon: MapPin, description: "Save a point of interest you discovered." },
];

interface AddStoryBlockDialogProps {
  ride: Ride;
  maintenanceLogs: Maintenance[];
  customizations: Customization[];
  children: React.ReactNode;
}

export function AddStoryBlockDialog({ ride, maintenanceLogs, customizations, children }: AddStoryBlockDialogProps) {
  const [open, setOpen] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [composerType, setComposerType] = useState<string | null>(null);
  const { user } = useAuth();
  const { toast } = useToast();
  
  const [imagePreview, setImagePreview] = useState<string | null>(null);

  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      title: '',
      story: '',
      privacy: 'private',
      mediaUrl: '',
      itemId: '',
    },
  });
  
  const removeImage = () => {
    setImagePreview(null);
    form.setValue('mediaUrl', '');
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
  
  const handleImageUpload = (downloadURL: string) => {
    form.setValue('mediaUrl', downloadURL);
    setImagePreview(downloadURL);
  }

  const handleBlockTypeSelect = (type: string) => {
    setComposerType(type);
  }
  
  const selectedItemId = form.watch('itemId');
  const selectedMaintenance = useMemo(() => maintenanceLogs.find(m => m.id === selectedItemId), [selectedItemId, maintenanceLogs]);
  const selectedCustomization = useMemo(() => customizations.find(c => c.id === selectedItemId), [selectedItemId, customizations]);


  async function onSubmit(values: z.infer<typeof formSchema>) {
    if (!user) {
      toast({ variant: 'destructive', title: 'Not Authenticated' });
      return;
    }
    
    setIsSubmitting(true);
    let postData: any = {
      author: { uid: user.uid, name: user.name, username: user.username, photoURL: user.photoURL },
      rideId: ride.id,
      privacy: values.privacy,
      createdAt: serverTimestamp(),
      lastActivityAt: serverTimestamp(),
      likeCount: 0,
      commentCount: 0,
    };

    try {
        switch(composerType) {
            case 'Media':
                 if (!values.mediaUrl) { throw new Error('Please upload an image for your media post.'); }
                 postData.type = 'photo';
                 postData.caption = values.title || 'New media added!';
                 postData.mediaURL = values.mediaUrl;
                 break;
            case 'Note':
                if (!values.story) { throw new Error('Please write a note to post.'); }
                postData.type = 'text';
                postData.caption = values.story;
                break;
            case 'Maintenance':
                if (!values.itemId || !selectedMaintenance) { throw new Error('Please select a maintenance log.'); }
                postData.type = 'milestone';
                postData.caption = `Completed: ${selectedMaintenance.type}`;
                postData.story = selectedMaintenance.experienceNotes;
                postData.itemId = values.itemId;
                postData.itemType = 'maintenance';
                break;
            case 'Mod':
                if (!values.itemId || !selectedCustomization) { throw new Error('Please select a part.'); }
                postData.type = 'milestone';
                postData.caption = `Installed: ${selectedCustomization.name}`;
                postData.story = selectedCustomization.notes;
                postData.mediaURL = selectedCustomization.photoURL;
                postData.itemId = values.itemId;
                postData.itemType = 'customization';
                break;
            case 'Trip':
            case 'Spot':
                // Placeholder logic
                postData.type = 'text';
                postData.caption = `${composerType} logging is coming soon!`;
                break;
            default:
                throw new Error('Invalid block type selected.');
        }

        await addDoc(collection(db, 'adventurePosts'), postData);
        toast({ title: 'Story Updated!', description: 'Your new entry has been added.' });
        handleOpenChange(false);

    } catch (error: any) {
        console.error('Error adding story block:', error);
        toast({ variant: 'destructive', title: 'Error', description: error.message || 'Could not save your story entry.' });
    } finally {
        setIsSubmitting(false);
    }
  }
  
  const ComposerView = () => {
    let title = `Add a ${composerType}`;
    let description = `Share a new entry for your ${ride.name}.`;

    if (composerType === 'Mod') title = "Showcase a Part";
    if (composerType === 'Maintenance') title = "Log a Service";

     return (
      <Form {...form}>
        <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
            <DialogHeader>
              <div className="flex items-center gap-4">
                  <Button variant="ghost" size="icon" onClick={resetComposer} className="flex-shrink-0">
                      <ArrowLeft className="w-5 h-5"/>
                  </Button>
                  <div>
                    <DialogTitle>{title}</DialogTitle>
                    <DialogDescription>{description}</DialogDescription>
                  </div>
              </div>
            </DialogHeader>
            <div className="space-y-6 max-h-[60vh] overflow-y-auto pr-2">
              
              {composerType === 'Media' && (
                <div className="space-y-4">
                  <FormItem>
                    <FormLabel>Media</FormLabel>
                    <FormControl>
                      {!imagePreview ? (
                          <div className="flex flex-col items-center justify-center p-6 border-2 border-dashed rounded-lg">
                              <React.Suspense fallback={<Loader2 className="w-8 h-8 animate-spin text-primary" />}>
                                <ImageCropper onUploadComplete={handleImageUpload} aspect={16/9} />
                              </React.Suspense>
                          </div>
                      ) : (
                          <div className="relative">
                              <Image src={imagePreview} alt="Image preview" width={500} height={300} className="rounded-lg object-cover w-full h-auto" />
                              <Button type="button" variant="destructive" size="icon" className="absolute top-2 right-2 h-7 w-7" onClick={removeImage} >
                                  <X className="h-4 w-4" />
                              </Button>
                          </div>
                      )}
                    </FormControl>
                  </FormItem>
                  <FormField control={form.control} name="title" render={({ field }) => (
                      <FormItem>
                          <FormLabel>Caption</FormLabel>
                          <FormControl><Input placeholder="e.g., 'The view from the top!'" {...field} /></FormControl>
                          <FormMessage />
                      </FormItem>
                  )} />
                </div>
              )}

              {composerType === 'Note' && (
                <FormField control={form.control} name="story" render={({ field }) => (
                    <FormItem>
                        <FormLabel>Note</FormLabel>
                        <FormControl><Textarea placeholder="Write down the details of your note..." className="resize-none" rows={5} {...field} /></FormControl>
                        <FormMessage />
                    </FormItem>
                )} />
              )}
              
              {composerType === 'Maintenance' && (
                  <FormField control={form.control} name="itemId" render={({ field }) => (
                    <FormItem className="space-y-3">
                        <FormLabel>Select a Completed Service</FormLabel>
                        <FormControl>
                            <RadioGroup onValueChange={field.onChange} defaultValue={field.value} className="flex flex-col space-y-1">
                                {maintenanceLogs.map(log => (
                                    <FormItem key={log.id} className="flex items-center space-x-3 space-y-0 border rounded-md p-3 has-[:checked]:bg-muted">
                                        <FormControl><RadioGroupItem value={log.id} /></FormControl>
                                        <FormLabel className="font-normal w-full cursor-pointer">
                                            <div className="flex justify-between items-center">
                                                <span>{log.type}</span>
                                                <span className="text-xs text-muted-foreground"><FormattedDate dateString={log.completionDate} format="d MMM yyyy" /></span>
                                            </div>
                                            <p className="text-xs text-muted-foreground line-clamp-1">{log.experienceNotes}</p>
                                        </FormLabel>
                                    </FormItem>
                                ))}
                            </RadioGroup>
                        </FormControl>
                        {maintenanceLogs.length === 0 && <p className="text-sm text-muted-foreground text-center py-4">No completed services found.</p>}
                        <FormMessage />
                         <Button variant="outline" size="sm" asChild><Link href={`/garage/rides/${ride.id}/maintenance`}><Plus className="w-4 h-4 mr-2"/>Add Service Log</Link></Button>
                    </FormItem>
                  )} />
              )}
              
               {composerType === 'Mod' && (
                  <FormField control={form.control} name="itemId" render={({ field }) => (
                    <FormItem className="space-y-3">
                        <FormLabel>Select an Installed Part</FormLabel>
                        <FormControl>
                            <RadioGroup onValueChange={field.onChange} defaultValue={field.value} className="flex flex-col space-y-1">
                                {customizations.map(part => (
                                    <FormItem key={part.id} className="flex items-center space-x-3 space-y-0 border rounded-md p-3 has-[:checked]:bg-muted">
                                        <FormControl><RadioGroupItem value={part.id} /></FormControl>
                                        <FormLabel className="font-normal w-full cursor-pointer flex items-center gap-4">
                                             <div className="relative w-16 h-12 rounded-md bg-muted overflow-hidden flex-shrink-0">
                                                {part.photoURL && <Image src={part.photoURL} alt={part.name} fill className="object-cover" />}
                                            </div>
                                            <div>
                                                <span>{part.name}</span>
                                                <p className="text-xs text-muted-foreground capitalize">{part.type}</p>
                                            </div>
                                        </FormLabel>
                                    </FormItem>
                                ))}
                            </RadioGroup>
                        </FormControl>
                        {customizations.length === 0 && <p className="text-sm text-muted-foreground text-center py-4">No parts installed on this ride.</p>}
                        <FormMessage />
                        <Button variant="outline" size="sm" asChild><Link href={`/garage/rides/${ride.id}/customizations`}><Plus className="w-4 h-4 mr-2"/>Manage Parts</Link></Button>
                    </FormItem>
                  )} />
              )}
              
              {(composerType === 'Trip' || composerType === 'Spot') && (
                  <div className="text-center py-10">
                      <p className="text-muted-foreground">This feature is coming soon!</p>
                  </div>
              )}

              <FormField control={form.control} name="privacy" render={({ field }) => (
                  <FormItem>
                    <FormLabel>Visibility</FormLabel>
                    <Select onValueChange={field.onChange} defaultValue={field.value}>
                      <FormControl><SelectTrigger><SelectValue placeholder="Select who can see this" /></SelectTrigger></FormControl>
                      <SelectContent>
                        <SelectItem value="private">Private (Only Me)</SelectItem>
                        <SelectItem value="followers">Followers</SelectItem>
                        <SelectItem value="public">Public</SelectItem>
                      </SelectContent>
                    </Select>
                    <FormMessage />
                  </FormItem>
              )}
            </div>
            <DialogFooter>
              <DialogClose asChild><Button type="button" variant="outline">Cancel</Button></DialogClose>
              <Button type="submit" disabled={isSubmitting}>
                {isSubmitting && <Loader2 className="w-4 h-4 mr-2 animate-spin" />}
                Save {composerType}
              </Button>
            </DialogFooter>
          </form>
     </Form>
    );
  };
  
  const BlockPickerView = () => (
    <>
        <DialogHeader>
            <DialogTitle>Add to Your Story</DialogTitle>
            <DialogDescription>What kind of entry do you want to add for {ride.name}?</DialogDescription>
        </DialogHeader>
        <div className="grid grid-cols-2 gap-4 py-4">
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
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <DialogTrigger asChild>
        {children}
      </DialogTrigger>
      <DialogContent className="sm:max-w-[480px]">
        {composerType ? <ComposerView /> : <BlockPickerView />}
      </DialogContent>
    </Dialog>
  );
}

    