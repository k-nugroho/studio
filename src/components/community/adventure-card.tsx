'use client';

import Image from 'next/image';
import type { AdventurePost } from '@/lib/types';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardFooter, CardHeader } from '@/components/ui/card';
import { Separator } from '@/components/ui/separator';
import { Heart, MessageCircle, Share2, MapPin } from 'lucide-react';
import LoginPromptDialog from '../auth/login-prompt-dialog';
import FormattedDate from '../FormattedDate';
import { placeholderImages } from '@/lib/placeholder-images';

interface AdventureCardProps {
  post: AdventurePost;
}

export default function AdventureCard({ post }: AdventureCardProps) {
  const authorImageHint = placeholderImages.find(p => p.imageUrl === post.author.photoURL)?.imageHint || 'profile person';
  const postImageHint = placeholderImages.find(p => p.id === post.id.replace('post-', 'adventure-post-') + '-media')?.imageHint || 'mountain landscape';

  return (
    <Card className="overflow-hidden">
      <CardHeader className="flex flex-row items-center gap-3 p-4">
        <Avatar>
          <AvatarImage src={post.author.photoURL} alt={post.author.name} data-ai-hint={authorImageHint} />
          <AvatarFallback>{post.author.name.charAt(0)}</AvatarFallback>
        </Avatar>
        <div className="flex flex-col">
            <span className="font-semibold">{post.author.name}</span>
            <span className="text-xs text-muted-foreground">
                Posted on <FormattedDate dateString={post.createdAt} format="PP" />
            </span>
        </div>
      </CardHeader>
      <CardContent className="p-0">
        <div className="aspect-video relative">
          <Image
            src={post.mediaURL}
            alt={post.caption}
            fill
            className="object-cover"
            data-ai-hint={postImageHint}
          />
        </div>
        <div className="p-4 space-y-2">
            <p className="text-sm">{post.caption}</p>
        </div>
        <div className="px-4 pb-4">
            <div className="flex items-center justify-between text-xs text-muted-foreground bg-secondary p-3 rounded-md">
                <div className="flex items-center gap-1">
                    <MapPin className="w-4 h-4 text-primary" />
                    <span>{post.routeStats.distanceKm} km</span>
                </div>
                <Separator orientation="vertical" className="h-4 bg-border" />
                <span>{post.routeStats.durationMin} min</span>
                <Separator orientation="vertical" className="h-4 bg-border" />
                <span>{post.routeStats.avgKph} km/h avg</span>
            </div>
        </div>
      </CardContent>
      <CardFooter className="flex flex-col items-start gap-4 p-4">
        <div className="flex items-center justify-between w-full">
            <div className="flex items-center gap-4">
                <LoginPromptDialog>
                    <Button variant="ghost" size="icon" className="flex items-center gap-2">
                        <Heart className="w-5 h-5" />
                        <span className="text-sm">{post.likeCount}</span>
                    </Button>
                </LoginPromptDialog>
                <LoginPromptDialog>
                    <Button variant="ghost" size="icon" className="flex items-center gap-2">
                        <MessageCircle className="w-5 h-5" />
                        <span className="text-sm">{post.commentCount}</span>
                    </Button>
                </LoginPromptDialog>
                <LoginPromptDialog>
                    <Button variant="ghost" size="icon">
                        <Share2 className="w-5 h-5" />
                    </Button>
                </LoginPromptDialog>
            </div>
            <LoginPromptDialog>
                <Button variant="secondary">
                  View Adventure Log
                </Button>
            </LoginPromptDialog>
        </div>
      </CardFooter>
    </Card>
  );
}
