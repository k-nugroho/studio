
'use client';

import { useState } from 'react';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger, DialogFooter } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Wrench, Settings, Route, Plus, Loader2 } from 'lucide-react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { useAuth } from '@/hooks/use-auth.tsx';
import { useToast } from '@/hooks/use-toast';
import { addDoc, collection, serverTimestamp } from 'firebase/firestore';
import { db } from '@/lib/firebase';
import React from 'react';

interface AddStoryBlockDialogProps {
  rideId: string;
  children: React.ReactNode;
}

const formSchema = z.object({
  title: z.string().min(3, "Title must be at least 3 characters."),
  caption: z.string().optional(),
  type: z.enum(['maintenance', 'mod', 'trip']),
});

function StoryBlockComposer({ rideId, onFinished }: { rideId: string, onFinished: () => void }) {
  const [isSubmitting, setIsSubmitting] = useState(false);
  const { user } = useAuth();
  const { toast } = useToast();

  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      title: '',
      caption: '',
      type: 'maintenance',
    },
  });

  const onSubmit = async (values: z.infer<typeof formSchema>) => {
    if (!user) return;
    setIsSubmitting(true);
    
    try {
        const postData: any = {
            author: { uid: user.uid, name: user.name, username: user.username, photoURL: user.photoURL },
            rideId,
            title: values.title,
            caption: values.caption,
            type: values.type,
            createdAt: serverTimestamp(),
            lastActivityAt: serverTimestamp(),
            likeCount: 0,
            commentCount: 0,
            privacy: 'private',
        };

        await addDoc(collection(db, 'adventurePosts'), postData);

        toast({ title: "Story Updated!", description: `A new ${values.type} block has been added.` });
        onFinished();
    } catch(e) {
        console.error("Error adding story block:", e);
        toast({ variant: 'destructive', title: 'Error', description: 'Could not save the new entry.' });
    } finally {
        setIsSubmitting(false);
    }
  };

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
        <DialogHeader>
            <DialogTitle>Add to Story</DialogTitle>
            <DialogDescription>Add a new entry to your ride's history.</DialogDescription>
        </DialogHeader>
        
        <FormField control={form.control} name="type" render={({ field }) => (
          <FormItem><FormLabel>Entry Type</FormLabel><FormControl>
            {/* Replace with a more visual picker if needed */}
            <select {...field} className="w-full p-2 border rounded-md">
                <option value="maintenance">Maintenance</option>
                <option value="mod">Modification</option>
                <option value="trip">Trip</option>
            </select>
          </FormControl><FormMessage /></FormItem>
        )}/>
        <FormField control={form.control} name="title" render={({ field }) => (
          <FormItem><FormLabel>Title</FormLabel><FormControl><Input placeholder="e.g., Annual Service" {...field} /></FormControl><FormMessage /></FormItem>
        )}/>
        <FormField control={form.control} name="caption" render={({ field }) => (
          <FormItem><FormLabel>Description / Notes</FormLabel><FormControl><Textarea placeholder="Add some details about this entry..." {...field} /></FormControl><FormMessage /></FormItem>
        )}/>

        <DialogFooter>
          <Button type="button" variant="ghost" onClick={onFinished}>Cancel</Button>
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
      <DialogContent>
        <StoryBlockComposer rideId={rideId} onFinished={handleFinished} />
      </DialogContent>
    </Dialog>
  );
}
