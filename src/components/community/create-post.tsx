
'use client';

import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Avatar, AvatarImage, AvatarFallback } from '../ui/avatar';
import { Button } from '../ui/button';
import { Textarea } from '../ui/textarea';
import { useAuth } from '@/hooks/use-auth';
import { placeholderImages } from '@/lib/placeholder-images';
import { addDoc, collection, serverTimestamp } from 'firebase/firestore';
import { db } from '@/lib/firebase';
import { useToast } from '@/hooks/use-toast';
import { Loader2, Image as ImageIcon, MapPin } from 'lucide-react';
import { Form, FormControl, FormField, FormItem } from '../ui/form';
import { Separator } from '../ui/separator';

const formSchema = z.object({
    text: z.string().min(1, "Post cannot be empty.").max(280, "Post cannot exceed 280 characters."),
});

export default function CreatePost() {
    const { user, isLoading: isAuthLoading } = useAuth();
    const { toast } = useToast();
    const [isSubmitting, setIsSubmitting] = useState(false);

    const form = useForm<z.infer<typeof formSchema>>({
        resolver: zodResolver(formSchema),
        defaultValues: {
            text: '',
        },
    });

    const onSubmit = async (values: z.infer<typeof formSchema>) => {
        if (!user) {
            toast({ variant: 'destructive', title: 'You must be logged in to post.' });
            return;
        }

        setIsSubmitting(true);
        try {
            await addDoc(collection(db, 'adventurePosts'), {
                author: {
                    uid: user.uid,
                    name: user.name,
                    photoURL: user.photoURL,
                },
                caption: values.text,
                type: 'text',
                createdAt: serverTimestamp(),
                likeCount: 0,
                commentCount: 0,
            });
            form.reset();
            toast({ title: 'Post Published!', description: 'Your post is now live.' });
        } catch (error) {
            console.error('Error creating post:', error);
            toast({ variant: 'destructive', title: 'Failed to publish post.' });
        } finally {
            setIsSubmitting(false);
        }
    };
    
    if (isAuthLoading || !user) {
        return null; // Don't show the component if user is not loaded
    }

    const userImageHint = placeholderImages.find(p => p.imageUrl === user.photoURL)?.imageHint || 'profile person';

    return (
        <div className="border-b p-4">
             <Form {...form}>
                <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
                    <div className="flex items-start gap-4">
                        <Avatar className="w-12 h-12">
                            <AvatarImage src={user.photoURL} alt={user.name} data-ai-hint={userImageHint} />
                            <AvatarFallback>{user.name.charAt(0)}</AvatarFallback>
                        </Avatar>
                        <FormField
                            control={form.control}
                            name="text"
                            render={({ field }) => (
                                <FormItem className='w-full'>
                                    <FormControl>
                                        <Textarea
                                            placeholder="What's happening?"
                                            className="w-full text-lg border-none focus-visible:ring-0 resize-none p-0"
                                            rows={2}
                                            {...field}
                                        />
                                    </FormControl>
                                </FormItem>
                            )}
                        />
                    </div>
                    <div className="flex items-center justify-end pl-16">
                        <div className="flex items-center gap-2">
                            <Button variant="ghost" size="icon" type="button" className="text-primary disabled:opacity-50" disabled>
                                <ImageIcon className="w-5 h-5" />
                            </Button>
                                <Button variant="ghost" size="icon" type="button" className="text-primary disabled:opacity-50" disabled>
                                <MapPin className="w-5 h-5" />
                            </Button>
                            <Separator orientation="vertical" className="h-6 mx-2" />
                            <Button type="submit" disabled={isSubmitting || !form.formState.isValid}>
                                {isSubmitting && <Loader2 className="w-4 h-4 mr-2 animate-spin" />}
                                Post
                            </Button>
                        </div>
                    </div>
                </form>
             </Form>
        </div>
    );
}
