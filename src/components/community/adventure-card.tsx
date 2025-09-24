
'use client';

import { useState } from 'react';
import Image from 'next/image';
import type { AdventurePost, User } from '@/lib/types';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader } from '@/components/ui/card';
import { Separator } from '@/components/ui/separator';
import { Heart, MessageCircle, Share2, MapPin } from 'lucide-react';
import LoginPromptDialog from '../auth/login-prompt-dialog';
import FormattedDate from '../FormattedDate';
import { placeholderImages } from '@/lib/placeholder-images';
import { useAuth } from '@/hooks/use-auth';
import { useToast } from '@/hooks/use-toast';
import { toggleLike, addComment } from '@/app/actions';
import { Textarea } from '../ui/textarea';
import { Loader2 } from 'lucide-react';
import { cn } from '@/lib/utils';

interface AdventureCardProps {
  post: AdventurePost;
}

export default function AdventureCard({ post }: AdventureCardProps) {
  const { user } = useAuth();
  const { toast } = useToast();
  const [isLiking, setIsLiking] = useState(false);
  const [isCommenting, setIsCommenting] = useState(false);
  const [showCommentInput, setShowCommentInput] = useState(false);
  const [commentText, setCommentText] = useState('');

  const authorImageHint = placeholderImages.find(p => p.imageUrl === post.author.photoURL)?.imageHint || 'profile person';
  const postImageHint = post.mediaURL ? (placeholderImages.find(p => p.imageUrl === post.mediaURL)?.imageHint || 'mountain landscape') : '';

  const isLiked = user && post.likes?.includes(user.uid);

  const handleLike = async () => {
    if (!user) return;
    if (isLiking) return;
    setIsLiking(true);
    try {
      await toggleLike(post.id, user.uid, !!isLiked);
    } catch (error) {
      toast({ variant: 'destructive', title: 'Error', description: 'Could not update like.' });
    } finally {
      setIsLiking(false);
    }
  };
  
  const handleCommentSubmit = async () => {
      if (!user || !commentText) return;
      setIsCommenting(true);
      try {
          await addComment(post.id, user, commentText);
          setCommentText('');
          setShowCommentInput(false);
          toast({ title: "Comment posted!" });
      } catch (error) {
          toast({ variant: 'destructive', title: 'Error', description: 'Could not post comment.' });
      } finally {
          setIsCommenting(false);
      }
  };


  const handleFeatureNotImplemented = () => {
    toast({
      title: "Coming Soon!",
      description: "This feature is under construction.",
    });
  };

  const actionButtons = (
    <div className="flex items-center gap-4">
      <Button variant="ghost" size="sm" className="flex items-center gap-2 text-muted-foreground" onClick={handleLike} disabled={isLiking}>
        <Heart className={cn("w-5 h-5", isLiked && "text-red-500 fill-current")} />
        <span className="text-sm">{post.likeCount}</span>
      </Button>
      <Button variant="ghost" size="sm" className="flex items-center gap-2 text-muted-foreground" onClick={() => setShowCommentInput(!showCommentInput)}>
        <MessageCircle className="w-5 h-5" />
        <span className="text-sm">{post.commentCount}</span>
      </Button>
      <Button variant="ghost" size="sm" className="text-muted-foreground" onClick={handleFeatureNotImplemented}>
        <Share2 className="w-5 h-5" />
      </Button>
    </div>
  );

  const guestActionButtons = (
     <div className="flex items-center gap-4">
      <LoginPromptDialog>
        <Button variant="ghost" size="sm" className="flex items-center gap-2 text-muted-foreground">
          <Heart className="w-5 h-5" />
          <span className="text-sm">{post.likeCount}</span>
        </Button>
      </LoginPromptDialog>
      <LoginPromptDialog>
        <Button variant="ghost" size="sm" className="flex items-center gap-2 text-muted-foreground">
          <MessageCircle className="w-5 h-5" />
          <span className="text-sm">{post.commentCount}</span>
        </Button>
      </LoginPromptDialog>
      <LoginPromptDialog>
        <Button variant="ghost" size="sm" className="text-muted-foreground">
          <Share2 className="w-5 h-5" />
        </Button>
      </LoginPromptDialog>
    </div>
  )

  return (
    <div className="border-b">
      <Card className="rounded-none shadow-none border-0">
        <CardHeader className="flex flex-row items-start gap-3 p-4">
            <Avatar>
            <AvatarImage src={post.author.photoURL} alt={post.author.name} data-ai-hint={authorImageHint} />
            <AvatarFallback>{post.author.name.charAt(0)}</AvatarFallback>
            </Avatar>
            <div className="flex flex-col flex-grow">
                <div className="flex justify-between items-start">
                    <div>
                        <span className="font-semibold hover:underline cursor-pointer">{post.author.name}</span>
                        {post.author.username && <span className="text-sm text-muted-foreground ml-1">@{post.author.username}</span>}
                        {post.createdAt && typeof post.createdAt !== 'object' && (
                            <span className="text-xs text-muted-foreground"> · <FormattedDate dateString={post.createdAt as string} /></span>
                        )}
                         {post.createdAt && typeof post.createdAt === 'object' && (
                             <span className="text-xs text-muted-foreground"> · <FormattedDate dateString={{ toDate: () => (post.createdAt as any).toDate() }} /></span>
                        )}
                    </div>
                </div>
                <p className="text-sm">{post.caption}</p>
            </div>
        </CardHeader>
        {post.mediaURL && (
            <CardContent className="p-0 pl-16 pr-4">
                <div className="aspect-video relative rounded-lg border overflow-hidden">
                <Image
                    src={post.mediaURL}
                    alt={post.caption}
                    fill
                    className="object-cover"
                    data-ai-hint={postImageHint}
                />
                </div>
            </CardContent>
        )}
        {post.routeStats && (
            <CardContent className="pl-16 pr-4 pt-4">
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
            </CardContent>
        )}
        <CardContent className="flex flex-col items-start gap-4 p-4 pl-16">
            <div className="flex items-center justify-between w-full">
                {user ? actionButtons : guestActionButtons}
            </div>
             {showCommentInput && (
                <div className="w-full flex items-start gap-3">
                    <Avatar className="w-8 h-8">
                        <AvatarImage src={user?.photoURL} />
                        <AvatarFallback>{user?.name.charAt(0)}</AvatarFallback>
                    </Avatar>
                    <div className="flex-grow space-y-2">
                        <Textarea 
                            placeholder="Write a comment..." 
                            value={commentText}
                            onChange={(e) => setCommentText(e.target.value)}
                            rows={1}
                            className="resize-none"
                        />
                        <div className="flex justify-end">
                            <Button size="sm" onClick={handleCommentSubmit} disabled={isCommenting || !commentText}>
                                {isCommenting && <Loader2 className="w-4 h-4 animate-spin mr-2" />}
                                Post
                            </Button>
                        </div>
                    </div>
                </div>
            )}
        </CardContent>
      </Card>
    </div>
  );
}
