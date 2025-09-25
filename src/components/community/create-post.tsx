
'use client';

import { useState, useRef, useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Avatar, AvatarImage, AvatarFallback } from '../ui/avatar';
import { Button } from '../ui/button';
import { Textarea } from '../ui/textarea';
import { useAuth } from '@/hooks/use-auth.tsx';
import { placeholderImages } from '@/lib/placeholder-images';
import { addDoc, collection, serverTimestamp, doc, onSnapshot } from 'firebase/firestore';
import { db, storage } from '@/lib/firebase';
import { ref, uploadBytes, getDownloadURL } from 'firebase/storage';
import { useToast } from '@/hooks/use-toast';
import { Loader2, Image as ImageIcon, MapPin, X, AtSign, Bike } from 'lucide-react';
import { Form, FormControl, FormField, FormItem } from '../ui/form';
import { Separator } from '../ui/separator';
import Image from 'next/image';
import type { Ride } from '@/lib/types';
import { useRouter } from 'next/navigation';

const formSchema = z.object({
    text: z.string().max(280, "Post cannot exceed 280 characters."),
});

interface CreatePostProps {
    rideId?: string | null;
    imageUrl?: string | null;
}

export default function CreatePost({ rideId, imageUrl }: CreatePostProps) {
    const { user, isLoading: isAuthLoading } = useAuth();
    const { toast } = useToast();
    const router = useRouter();
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [imagePreview, setImagePreview] = useState<string | null>(imageUrl || null);
    const [imageFile, setImageFile] = useState<File | null>(null);
    const [taggedRide, setTaggedRide] = useState<Ride | null>(null);
    const fileInputRef = useRef<HTMLInputElement>(null);

    const form = useForm<z.infer<typeof formSchema>>({
        resolver: zodResolver(formSchema),
        defaultValues: {
            text: '',
        },
    });

    useEffect(() => {
        if (rideId && db) {
            const unsub = onSnapshot(doc(db, "rides", rideId), (doc) => {
                if (doc.exists()) {
                    setTaggedRide({ id: doc.id, ...doc.data() } as Ride);
                }
            });
            return () => unsub();
        }
    }, [rideId]);

    useEffect(() => {
        if (imageUrl) {
            setImagePreview(imageUrl);
        }
    }, [imageUrl]);


    const textValue = form.watch('text');
    const characterCount = textValue?.length || 0;

    const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
        const file = event.target.files?.[0];
        if (file) {
            setImageFile(file);
            const reader = new FileReader();
            reader.onloadend = () => {
                setImagePreview(reader.result as string);
            };
            reader.readAsDataURL(file);
        }
    };
    
    const removeImage = () => {
        setImageFile(null);
        setImagePreview(null);
        if(fileInputRef.current) {
            fileInputRef.current.value = "";
        }
        // If the image was passed via URL param, remove it from the URL
        if(imageUrl) {
            router.replace('/social', { scroll: false });
        }
    }

    const onSubmit = async (values: z.infer<typeof formSchema>) => {
        if (!user) {
            toast({ variant: 'destructive', title: 'You must be logged in to post.' });
            return;
        }
        
        if (!values.text && !imagePreview) {
            form.setError("text", { type: "manual", message: "Post cannot be empty." });
            return;
        }

        setIsSubmitting(true);
        let mediaURL = imageUrl || '';

        try {
            if (imageFile) {
                const storageRef = ref(storage, `posts/${user.uid}/${Date.now()}-${imageFile.name}`);
                const snapshot = await uploadBytes(storageRef, imageFile);
                mediaURL = await getDownloadURL(snapshot.ref);
            }
            
            const time = serverTimestamp();

            const postData: any = {
                author: {
                    uid: user.uid,
                    name: user.name,
                    username: user.username,
                    photoURL: user.photoURL,
                },
                caption: values.text,
                type: mediaURL ? 'photo' : 'text',
                createdAt: time,
                lastActivityAt: time,
                likeCount: 0,
                commentCount: 0,
            };

            if (mediaURL) {
                postData.mediaURL = mediaURL;
            }
            if (taggedRide) {
                postData.rideId = taggedRide.id;
            }

            await addDoc(collection(db, 'adventurePosts'), postData);
            
            form.reset();
            removeImage();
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
                        <div className="w-full">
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
                             {imagePreview && (
                                <div className="mt-4 relative">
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
                             {taggedRide && (
                                <div className="mt-2 text-sm text-muted-foreground flex items-center gap-2">
                                    <Bike className="w-4 h-4"/>
                                    <span>Tagging: <strong>{taggedRide.name}</strong></span>
                                </div>
                            )}
                        </div>
                    </div>
                    <div className="flex items-center justify-between pl-16">
                        <div className="flex items-center gap-1">
                             <input
                                type="file"
                                ref={fileInputRef}
                                onChange={handleFileChange}
                                accept="image/*,image/gif"
                                className="hidden"
                            />
                            <Button variant="ghost" size="icon" type="button" className="text-primary" onClick={() => fileInputRef.current?.click()}>
                                <ImageIcon className="w-5 h-5" />
                            </Button>
                            <Button variant="ghost" size="icon" type="button" className="text-primary disabled:opacity-50" disabled>
                                <AtSign className="w-5 h-5" />
                            </Button>
                            <Button variant="ghost" size="icon" type="button" className="text-primary disabled:opacity-50" disabled>
                                <MapPin className="w-5 h-5" />
                            </Button>
                        </div>
                         <div className="flex items-center gap-4">
                            {characterCount > 0 && (
                                <span className={`text-sm ${characterCount > 280 ? 'text-destructive' : 'text-muted-foreground'}`}>
                                    {characterCount} / 280
                                </span>
                            )}
                            <Separator orientation="vertical" className="h-6" />
                            <Button type="submit" disabled={isSubmitting || (!form.getValues('text') && !imagePreview) || characterCount > 280}>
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

    