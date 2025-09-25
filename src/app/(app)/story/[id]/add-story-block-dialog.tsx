
'use client';

import { useState } from 'react';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger, DialogFooter } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Wrench, Settings, Route, MapPin, Camera, FileText, Minus, Bike, Loader2, CalendarIcon, Users } from 'lucide-react';
import { useForm, useFieldArray } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Switch } from '@/components/ui/switch';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { Calendar } from '@/components/ui/calendar';
import { cn } from '@/lib/utils';
import { format } from 'date-fns';
import { useAuth } from '@/hooks/use-auth.tsx';
import { useToast } from '@/hooks/use-toast';
import { addDoc, collection, serverTimestamp } from 'firebase/firestore';
import { db } from '@/lib/firebase';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Separator } from '@/components/ui/separator';
import React from 'react';

interface AddStoryBlockDialogProps {
  rideId: string;
  children: React.ReactNode;
}

type BlockType = 'maintenance' | 'mod' | 'trip' | 'spot' | 'media' | 'note' | 'divider';

const entryTypes = [
  { type: 'maintenance' as BlockType, icon: Wrench, title: 'Maintenance', description: 'Log a completed service.' },
  { type: 'mod' as BlockType, icon: Settings, title: 'Mod', description: 'Add a new part you installed.' },
  { type: 'trip' as BlockType, icon: Route, title: 'Trip / Ride', description: 'Log a completed ride or route.' },
  { type: 'spot' as BlockType, icon: MapPin, title: 'Spot', description: 'Save a new favorite spot.' },
  { type: 'media' as BlockType, icon: Camera, title: 'Media', description: 'Share a photo or video.' },
  { type: 'note' as BlockType, icon: FileText, title: 'Note', description: 'Write a simple text update.' },
  { type: 'divider' as BlockType, icon: Minus, title: 'Divider', description: 'Add a visual break in your story.' },
];

const baseSchema = z.object({
  title: z.string().min(1, "Title is required"),
  date: z.date(),
  tags: z.string().optional(),
  location: z.string().optional(),
  privacy: z.enum(['private', 'followers', 'public']),
  contributors: z.string().optional(),
  rideId: z.string(),
});

const maintenanceSchema = baseSchema.extend({
  type: z.literal('maintenance'),
  serviceType: z.string().min(1, "Service type is required"),
  mileage: z.coerce.number().optional(),
  cost: z.coerce.number().optional(),
  vendor: z.string().optional(),
  parts: z.string().optional(),
  nextDueDate: z.date().optional(),
});

const modSchema = baseSchema.extend({
  type: z.literal('mod'),
  modCategory: z.string().min(1, "Category is required"),
  modPrice: z.coerce.number().optional(),
  modVendor: z.string().optional(),
  installNotes: z.string().optional(),
});

const tripSchema = baseSchema.extend({
    type: z.literal('trip'),
    tripRoute: z.string().optional(),
    tripDistance: z.coerce.number().optional(),
    tripTime: z.coerce.number().optional(),
});

const spotSchema = baseSchema.extend({
    type: z.literal('spot'),
    spotName: z.string().min(1, "Spot name is required"),
    spotType: z.enum(['scenic', 'food', 'fuel', 'workshop']),
    spotAddress: z.string().optional(),
    spotRating: z.coerce.number().optional(),
    spotNotes: z.string().optional(),
});

const mediaSchema = baseSchema.extend({
    type: z.literal('media'),
    mediaCaption: z.string().optional(),
});

const noteSchema = baseSchema.extend({
    type: z.literal('note'),
    noteText: z.string().optional(),
});

const dividerSchema = baseSchema.extend({
    type: z.literal('divider'),
    dividerIcon: z.string().optional(),
});


const formSchema = z.discriminatedUnion("type", [
    maintenanceSchema,
    modSchema,
    tripSchema,
    spotSchema,
    mediaSchema,
    noteSchema,
    dividerSchema
]);

function StoryBlockComposer({ rideId, onFinished }: { rideId: string, onFinished: () => void }) {
  const [selectedType, setSelectedType] = useState<BlockType | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const { user } = useAuth();
  const { toast } = useToast();

  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    // We can't set defaultValues here because of the discriminated union.
    // They will be set when a type is selected.
  });

  const handleTypeSelect = (type: BlockType) => {
    setSelectedType(type);
    // Reset form with default values for the selected type
    form.reset({
      type: type,
      rideId,
      privacy: 'private',
      date: new Date(),
      title: '',
      tags: '',
      location: '',
      contributors: '',
    });
  };

  const onSubmit = async (values: z.infer<typeof formSchema>) => {
    if (!user || !selectedType) return;
    setIsSubmitting(true);
    
    try {
        const post: Partial<any> = {
            author: { uid: user.uid, name: user.name, username: user.username, photoURL: user.photoURL },
            ownerId: user.uid,
            rideId: values.rideId,
            title: values.title,
            createdAt: values.date,
            type: selectedType,
            privacy: values.privacy,
            tags: values.tags?.split(',').map(t => t.trim()).filter(Boolean),
            location: values.location,
            contributors: values.contributors?.split(',').map(c => c.trim()).filter(Boolean),
            caption: '', 
            likeCount: 0,
            commentCount: 0,
            lastActivityAt: serverTimestamp(),
        };

        switch (values.type) {
            case 'maintenance':
                post.caption = `Completed a ${values.serviceType} service.`;
                post.maintenanceDetails = { 
                    serviceType: values.serviceType, 
                    mileage: values.mileage, 
                    cost: values.cost, 
                    vendorId: values.vendor, 
                    parts: values.parts?.split(',').map(p => p.trim()).filter(Boolean), 
                    nextDueDate: values.nextDueDate 
                };
                break;
            case 'mod':
                post.caption = `Installed a new ${values.modCategory} mod: ${values.title}.`;
                post.modDetails = { category: values.modCategory, vendorId: values.modVendor, price: values.modPrice };
                break;
            case 'trip':
                post.caption = `Logged a trip: ${values.title}.`;
                post.tripDetails = { routeId: values.tripRoute };
                post.routeStats = { distanceKm: values.tripDistance, durationMin: values.tripTime, avgKph: (values.tripDistance || 0) / ((values.tripTime || 1) / 60) };
                break;
            case 'spot':
                post.caption = `Visited a new spot: ${values.spotName}.`;
                post.spotDetails = {
                    spotName: values.spotName,
                    spotType: values.spotType,
                    address: values.spotAddress,
                    rating: values.spotRating,
                    notes: values.spotNotes,
                };
                break;
            case 'media':
                post.caption = values.mediaCaption || '';
                break;
            case 'note':
                post.caption = values.noteText || '';
                break;
            case 'divider':
                post.caption = `Milestone: ${values.title}`;
                post.dividerDetails = { icon: values.dividerIcon };
                break;
        }

        await addDoc(collection(db, 'adventurePosts'), post);

        toast({ title: "Story Updated!", description: `A new ${selectedType} block has been added.` });
        onFinished();
    } catch(e) {
        console.error("Error adding story block:", e);
        toast({ variant: 'destructive', title: 'Error', description: 'Could not save the new entry.' });
    } finally {
        setIsSubmitting(false);
    }
  };

  const renderUniversalFields = () => (
    <>
      <FormField control={form.control} name="title" render={({ field }) => ( <FormItem><FormLabel>Title</FormLabel><FormControl><Input placeholder="e.g., Annual Service" {...field} /></FormControl><FormMessage /></FormItem> )}/>
      <FormField control={form.control} name="date" render={({ field }) => (
          <FormItem className="flex flex-col"><FormLabel>Date & Time</FormLabel><Popover><PopoverTrigger asChild><FormControl><Button variant="outline" className={cn(!field.value && "text-muted-foreground")}>{field.value ? format(field.value, "PPP") : <span>Pick a date</span>}<CalendarIcon className="ml-auto h-4 w-4 opacity-50" /></Button></FormControl></PopoverTrigger><PopoverContent className="w-auto p-0" align="start"><Calendar mode="single" selected={field.value} onSelect={field.onChange} /></PopoverContent></Popover><FormMessage /></FormItem>
      )}/>
      <div className="grid grid-cols-2 gap-4">
        <FormField control={form.control} name="tags" render={({ field }) => ( <FormItem><FormLabel>Tags</FormLabel><FormControl><Input placeholder="service, oil, touring" {...field} /></FormControl><FormMessage /></FormItem> )}/>
        <FormField control={form.control} name="location" render={({ field }) => ( <FormItem><FormLabel>Location</FormLabel><FormControl><Input placeholder="Jakarta, Indonesia" {...field} /></FormControl><FormMessage /></FormItem> )}/>
      </div>
      <Separator />
      <div className="grid grid-cols-2 gap-4">
        <FormField control={form.control} name="privacy" render={({ field }) => (
          <FormItem><FormLabel>Privacy</FormLabel><Select onValueChange={field.onChange} defaultValue={field.value}><FormControl><SelectTrigger><SelectValue /></SelectTrigger></FormControl><SelectContent><SelectItem value="private">Private</SelectItem><SelectItem value="followers">Followers</SelectItem><SelectItem value="public">Public</SelectItem></SelectContent></Select><FormMessage /></FormItem>
        )}/>
        <FormField control={form.control} name="contributors" render={({ field }) => ( <FormItem><FormLabel>Contributors</FormLabel><FormControl><Input placeholder="@user1, @user2" {...field} /></FormControl><FormMessage /></FormItem> )}/>
      </div>
    </>
  );

  const renderBlockSpecificFields = () => {
    switch (selectedType) {
        case 'maintenance': return (
            <div className="space-y-4">
                <FormField control={form.control} name="serviceType" render={({ field }) => ( <FormItem><FormLabel>Service Type</FormLabel><FormControl><Input placeholder="Oil Change, Chain Clean, etc." {...field} /></FormControl><FormMessage /></FormItem> )}/>
                <div className="grid grid-cols-2 gap-4">
                    <FormField control={form.control} name="mileage" render={({ field }) => ( <FormItem><FormLabel>Mileage (km)</FormLabel><FormControl><Input type="number" {...field} /></FormControl></FormItem> )}/>
                    <FormField control={form.control} name="cost" render={({ field }) => ( <FormItem><FormLabel>Cost (Rp)</FormLabel><FormControl><Input type="number" {...field} /></FormControl></FormItem> )}/>
                </div>
                <FormField control={form.control} name="vendor" render={({ field }) => ( <FormItem><FormLabel>Vendor/Workshop</FormLabel><FormControl><Input placeholder="Bengkel Maju Jaya" {...field} /></FormControl></FormItem> )}/>
                <FormField control={form.control} name="parts" render={({ field }) => ( <FormItem><FormLabel>Parts List</FormLabel><FormControl><Textarea placeholder="Comma-separated parts..." {...field} /></FormControl></FormItem> )}/>
            </div>
        );
        case 'mod': return (
             <div className="space-y-4">
                <FormField control={form.control} name="modCategory" render={({ field }) => ( <FormItem><FormLabel>Category</FormLabel><FormControl><Input placeholder="Exhaust, Tires, Cosmetics" {...field} /></FormControl><FormMessage /></FormItem> )}/>
                <FormField control={form.control} name="modVendor" render={({ field }) => ( <FormItem><FormLabel>Vendor/Store</FormLabel><FormControl><Input placeholder="Toko Racing" {...field} /></FormControl></FormItem> )}/>
                <FormField control={form.control} name="modPrice" render={({ field }) => ( <FormItem><FormLabel>Price (Rp)</FormLabel><FormControl><Input type="number" {...field} /></FormControl><FormMessage /></FormItem> )}/>
                <FormField control={form.control} name="installNotes" render={({ field }) => ( <FormItem><FormLabel>Install Notes</FormLabel><FormControl><Textarea placeholder="Notes about the installation process..." {...field} /></FormControl><FormMessage /></FormItem> )}/>
            </div>
        );
        case 'trip': return (
            <div className="space-y-4">
                <FormField control={form.control} name="tripRoute" render={({ field }) => ( <FormItem><FormLabel>Route</FormLabel><FormControl><Input placeholder="Link to route or description" {...field} /></FormControl></FormItem> )}/>
                <div className="grid grid-cols-2 gap-4">
                    <FormField control={form.control} name="tripDistance" render={({ field }) => ( <FormItem><FormLabel>Distance (km)</FormLabel><FormControl><Input type="number" {...field} /></FormControl></FormItem> )}/>
                    <FormField control={form.control} name="tripTime" render={({ field }) => ( <FormItem><FormLabel>Moving Time (min)</FormLabel><FormControl><Input type="number" {...field} /></FormControl></FormItem> )}/>
                </div>
            </div>
        );
        case 'spot': return (
            <div className="space-y-4">
                <FormField control={form.control} name="spotName" render={({ field }) => ( <FormItem><FormLabel>Spot Name</FormLabel><FormControl><Input placeholder="e.g., Kopi Klotok" {...field} /></FormControl><FormMessage /></FormItem> )}/>
                 <FormField
                    control={form.control}
                    name="spotType"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Spot Type</FormLabel>
                        <Select onValueChange={field.onChange} defaultValue={field.value}>
                          <FormControl>
                            <SelectTrigger>
                              <SelectValue placeholder="Select a type" />
                            </SelectTrigger>
                          </FormControl>
                          <SelectContent>
                            <SelectItem value="scenic">Scenic</SelectItem>
                            <SelectItem value="food">Food</SelectItem>
                            <SelectItem value="fuel">Fuel</SelectItem>
                            <SelectItem value="workshop">Workshop</SelectItem>
                          </SelectContent>
                        </Select>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                <FormField control={form.control} name="spotAddress" render={({ field }) => ( <FormItem><FormLabel>Address</FormLabel><FormControl><Input placeholder="Full address" {...field} /></FormControl></FormItem> )}/>
                <FormField control={form.control} name="spotNotes" render={({ field }) => ( <FormItem><FormLabel>Notes</FormLabel><FormControl><Textarea placeholder="Your thoughts on the spot..." {...field} /></FormControl></FormItem> )}/>
            </div>
        );
        case 'media': return (
            <FormField control={form.control} name="mediaCaption" render={({ field }) => ( <FormItem><FormLabel>Caption</FormLabel><FormControl><Textarea placeholder="Add a caption to your media..." {...field} /></FormControl></FormItem> )}/>
        );
        case 'note': return (
            <FormField control={form.control} name="noteText" render={({ field }) => ( <FormItem><FormLabel>Note</FormLabel><FormControl><Textarea placeholder="Write your thoughts..." rows={5} {...field} /></FormControl></FormItem> )}/>
        );
        default: return null;
    }
  }

  if (!selectedType) {
    return (
        <>
            <DialogHeader>
                <DialogTitle>Add to Story</DialogTitle>
                <DialogDescription>What kind of entry do you want to add?</DialogDescription>
            </DialogHeader>
            <div className="grid grid-cols-2 gap-4 py-4">
            {entryTypes.map(({ type, icon: Icon, title, description }) => (
                <button key={type} onClick={() => handleTypeSelect(type)} className="flex flex-col items-center justify-center p-4 text-center border rounded-lg hover:bg-accent hover:text-accent-foreground transition-colors h-32">
                <Icon className="w-8 h-8 mb-2" />
                <p className="font-semibold">{title}</p>
                <p className="text-xs text-muted-foreground">{description}</p>
                </button>
            ))}
            </div>
        </>
    );
  }

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
        <DialogHeader>
          <div className="flex items-center gap-4">
              <div className="flex-shrink-0 bg-muted text-muted-foreground rounded-full h-10 w-10 flex items-center justify-center">
                  {React.createElement(entryTypes.find(e => e.type === selectedType)!.icon, { className: 'w-5 h-5'})}
              </div>
              <div>
                <DialogTitle className="capitalize text-xl">{selectedType} Block</DialogTitle>
                <DialogDescription>Fill out the details for your new story entry.</DialogDescription>
              </div>
          </div>
        </DialogHeader>
        <ScrollArea className="h-96 pr-6">
            <div className="space-y-4">
              {renderUniversalFields()}
              <Separator />
              {renderBlockSpecificFields()}
            </div>
        </ScrollArea>
        <DialogFooter>
          <Button type="button" variant="ghost" onClick={() => setSelectedType(null)}>Back</Button>
          <Button type="submit" disabled={isSubmitting}>
            {isSubmitting && <Loader2 className="w-4 h-4 mr-2 animate-spin" />}
            Add to Story
          </Button>
        </DialogFooter>
      </form>
    </Form>
  )
}

export default function AddStoryBlockDialog({ rideId, children }: AddStoryBlockDialogProps) {
  const [open, setOpen] = useState(false);

  const handleFinished = () => {
    setOpen(false);
  }

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>{children}</DialogTrigger>
      <DialogContent className="sm:max-w-lg">
        <StoryBlockComposer rideId={rideId} onFinished={handleFinished} />
      </DialogContent>
    </Dialog>
  );
}
