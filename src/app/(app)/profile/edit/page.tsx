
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
import { ArrowLeft, Loader2 } from "lucide-react"
import { users } from '@/lib/data';
import { useRouter } from 'next/navigation';
import { useToast } from '@/hooks/use-toast';
import Link from 'next/link';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { placeholderImages } from '@/lib/placeholder-images';
import { useEffect, useState } from 'react';
import type { User } from '@/lib/types';


const formSchema = z.object({
  name: z.string().min(2, 'Name is required'),
  photoURL: z.string().url('Must be a valid URL'),
  ridingStyle: z.enum(['Touring', 'Commuter', 'Off-road', 'Sport', 'Cruiser']),
});

export default function EditProfilePage() {
  const router = useRouter();
  const { toast } = useToast();
  const [user, setUser] = useState<User | null>(null);

  useEffect(() => {
    const userJson = localStorage.getItem('currentUser');
    if (userJson) {
      setUser(JSON.parse(userJson));
    } else {
      setUser(users[0]);
    }
  }, []);

  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      name: '',
      photoURL: '',
    },
  });

  useEffect(() => {
    if (user) {
      form.reset({
        name: user.name,
        photoURL: user.photoURL,
        ridingStyle: user.ridingStyle as any,
      });
    }
  }, [user, form]);


  const photoURL = form.watch('photoURL');

  function onSubmit(values: z.infer<typeof formSchema>) {
    // In a real app, you would save this to a database
    const userIndex = users.findIndex(u => u.uid === user!.uid);
    if (userIndex !== -1) {
        const updatedUser = { ...users[userIndex], ...values };
        users[userIndex] = updatedUser;
        localStorage.setItem('currentUser', JSON.stringify(updatedUser));
    }


    toast({
      title: "Profile Updated",
      description: "Your profile details have been saved.",
    });
    router.push(`/profile`);
  }
  
  if (!user) {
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
                <CardDescription>
                    Keep your profile details up to date.
                </CardDescription>
            </CardHeader>
            <CardContent>
                <Form {...form}>
                <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-8">
                    <div className="flex justify-center">
                        <Avatar className="w-24 h-24 mx-auto mb-4 border-4 border-primary/20">
                            <AvatarImage src={photoURL} alt={form.getValues('name')} data-ai-hint={userImageHint} />
                            <AvatarFallback>{form.getValues('name')?.charAt(0)}</AvatarFallback>
                        </Avatar>
                    </div>

                    <FormField
                    control={form.control}
                    name="name"
                    render={({ field }) => (
                        <FormItem>
                        <FormLabel>Name</FormLabel>
                        <FormControl>
                            <Input placeholder="Your Name" {...field} />
                        </FormControl>
                        <FormMessage />
                        </FormItem>
                    )}
                    />

                    <FormField
                    control={form.control}
                    name="photoURL"
                    render={({ field }) => (
                        <FormItem>
                        <FormLabel>Photo URL</FormLabel>
                        <FormControl>
                            <Input placeholder="https://example.com/your-photo.jpg" {...field} />
                        </FormControl>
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
                            <Select
                                onValueChange={field.onChange}
                                value={field.value}
                            >
                                <FormControl>
                                <SelectTrigger>
                                    <SelectValue placeholder="Select your riding style" />
                                </SelectTrigger>
                                </FormControl>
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
                        <Button type="submit">Save Changes</Button>
                    </div>
                </form>
                </Form>
            </CardContent>
        </Card>
    </div>
  )
}
