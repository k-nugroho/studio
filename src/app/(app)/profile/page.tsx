
'use client';

import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { placeholderImages } from '@/lib/placeholder-images';
import { Pencil, Bike, Loader2, AtSign } from 'lucide-react';
import Link from 'next/link';
import { useAuth } from '@/hooks/use-auth.tsx';

export default function ProfilePage() {
  const { user, isLoading } = useAuth();

  if (isLoading || !user) {
    return (
        <div className="flex justify-center items-center h-full">
            <Loader2 className="w-8 h-8 animate-spin text-primary" />
        </div>
    );
  }
  
  const userImageHint = placeholderImages.find(p => p.imageUrl === user.photoURL)?.imageHint || 'profile person';

  return (
    <div className="space-y-8 max-w-2xl mx-auto">
      <div>
        <h1 className="text-3xl font-bold">My Profile</h1>
        <p className="text-muted-foreground">
          View and manage your personal information.
        </p>
      </div>

      <Card>
        <CardHeader className="items-center text-center">
            <Avatar className="w-24 h-24 mb-4 border-4 border-primary/20">
                <AvatarImage src={user.photoURL} alt={user.name} data-ai-hint={userImageHint} />
                <AvatarFallback>{user.name.charAt(0)}</AvatarFallback>
            </Avatar>
            <CardTitle className="text-3xl">{user.name}</CardTitle>
            <div className="flex items-center gap-2 text-muted-foreground">
                <AtSign className="w-4 h-4" />
                <span>{user.username}</span>
            </div>
            <p className="text-sm text-muted-foreground pt-2">{user.email}</p>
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
             <div className="border-t pt-6">
                 <div className="grid grid-cols-2 text-center">
                     <div>
                         <p className="font-bold text-2xl">{user.followers?.length || 0}</p>
                         <p className="text-sm text-muted-foreground">Followers</p>
                     </div>
                      <div>
                         <p className="font-bold text-2xl">{user.following?.length || 0}</p>
                         <p className="text-sm text-muted-foreground">Following</p>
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
