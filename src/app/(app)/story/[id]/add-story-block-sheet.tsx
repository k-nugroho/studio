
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
import { Loader2, Plus } from 'lucide-react';
import { useAuth } from '@/hooks/use-auth.tsx';
import { useToast } from '@/hooks/use-toast';
import { db } from '@/lib/firebase';
import { addDoc, collection, serverTimestamp } from 'firebase/firestore';
import type { Ride } from '@/lib/types';

const formSchema = z.object({
  title: z.string().min(1, 'A title or caption is required.'),
  story: z.string().optional(),
  privacy: z.enum(['private', 'followers', 'public']),
});

interface AddStoryBlockSheetProps {
  ride: Ride;
  children: React.ReactNode;
}

export function AddStoryBlockSheet({ ride, children }: AddStoryBlockSheetProps) {
  const [open, setOpen] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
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
      form.reset();
      setOpen(false);
    } catch (error) {
      console.error('Error adding story block:', error);
      toast({ variant: 'destructive', title: 'Error', description: 'Could not save your story entry.' });
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <Sheet open={open} onOpenChange={setOpen}>
      <SheetTrigger asChild>
        {children}
      </SheetTrigger>
      <SheetContent side="bottom" className="p-0">
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)}>
            <SheetHeader className="p-6">
              <SheetTitle>Add a Note to Your Story</SheetTitle>
              <SheetDescription>
                Add a text entry to document a thought or event for your {ride.name}.
              </SheetDescription>
            </SheetHeader>
            <div className="space-y-6 px-6 pb-6">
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
      </SheetContent>
    </Sheet>
  );
}
