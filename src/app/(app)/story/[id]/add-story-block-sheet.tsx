
'use client';

import { useState } from 'react';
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
  SheetTrigger,
  SheetClose,
} from '@/components/ui/sheet';
import { Loader2, Plus, ArrowLeft, FileText, Image as ImageIcon, MapPin, Route, Wrench, Settings } from 'lucide-react';
import { useAuth } from '@/hooks/use-auth.tsx';
import { useToast } from '@/hooks/use-toast';
import { db } from '@/lib/firebase';
import { addDoc, collection, serverTimestamp } from 'firebase/firestore';
import type { Ride } from '@/lib/types';
import { Card, CardTitle } from '@/components/ui/card';

const formSchema = z.object({
  title: z.string().min(1, 'A title or caption is required.'),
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

  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      title: '',
      story: '',
      privacy: 'private',
    },
  });

  const handleOpenChange = (isOpen: boolean) => {
    setOpen(isOpen);
    if (!isOpen) {
      // Reset state when sheet closes
      setTimeout(() => {
        setComposerType(null);
        form.reset();
      }, 300);
    }
  }

  const handleBlockTypeSelect = (type: string) => {
    if (type === 'Note') {
        setComposerType('Note');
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
    try {
      const postData = {
        author: {
          uid: user.uid,
          name: user.name,
          username: user.username,
          photoURL: user.photoURL,
        },
        rideId: ride.id,
        caption: values.title,
        story: values.story,
        type: 'text' as const,
        privacy: values.privacy,
        createdAt: serverTimestamp(),
        lastActivityAt: serverTimestamp(),
        likeCount: 0,
        commentCount: 0,
      };

      await addDoc(collection(db, 'adventurePosts'), postData);
      toast({ title: 'Story Updated!', description: 'Your new note has been added.' });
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
                  <Button variant="ghost" size="icon" onClick={() => setComposerType(null)} className="flex-shrink-0">
                      <ArrowLeft className="w-5 h-5"/>
                  </Button>
                  <div>
                    <SheetTitle>Add a Note</SheetTitle>
                    <SheetDescription>
                        Jot down a quick thought or memory for your {ride.name}.
                    </SheetDescription>
                  </div>
              </div>
            </SheetHeader>
            <div className="space-y-6 px-6 pb-6 flex-grow overflow-y-auto">
              <FormField
                control={form.control}
                name="title"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Title / Caption</FormLabel>
                    <FormControl>
                      <Input placeholder="e.g., 'First Impressions' or 'A Quick Thought'" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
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
                Save Note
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

