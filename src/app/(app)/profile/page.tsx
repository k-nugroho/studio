
'use client';

import { users } from '@/lib/data';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { placeholderImages } from '@/lib/placeholder-images';
import { Pencil, Mail, Bike, Loader2 } from 'lucide-react';
import Link from 'next/link';
import { useEffect, useState } from 'react';
import type { User } from '@/lib/types';

export default function ProfilePage() {
  const [user, setUser] = useState<User | null>(null);

  useEffect(() => {
    const userJson = localStorage.getItem('currentUser');
    if (userJson) {
        setUser(JSON.parse(userJson));
    } else {
        setUser(users[0]);
    }
  }, []);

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
      <div>
        <h1 className="text-3xl font-bold">My Profile</h1>
        <p className="text-muted-foreground">
          View and manage your personal information.
        </p>
      </div>

      <Card className="max-w-2xl mx-auto">
        <CardHeader className="text-center">
            <Avatar className="w-24 h-24 mx-auto mb-4 border-4 border-primary/20">
                <AvatarImage src={user.photoURL} alt={user.name} data-ai-hint={userImageHint} />
                <AvatarFallback>{user.name.charAt(0)}</AvatarFallback>
            </Avatar>
            <CardTitle className="text-3xl">{user.name}</CardTitle>
            <CardDescription>{user.email}</CardDescription>
        </CardHeader>
        <CardContent className="space-y-6">
            <div className="border-t pt-6">
                <div className="flex items-center gap-4 text-lg">
                    <Bike className="w-6 h-6 text-primary" />
                    <div>
                        <p className="text-sm text-muted-foreground">Riding Style</p>
                        <p className="font-semibold">{user.ridingStyle || 'Not set'}</p>
                    </div>
                </div>
            </div>
        </CardContent>
        <CardContent>
             <Button asChild className="w-full">
                <Link href="/profile/edit">
                    <Pencil className="w-4 h-4 mr-2" />
                    Edit Profile
                </Link>
            </Button>
        </CardContent>
      </Card>
    </div>
  );
}
