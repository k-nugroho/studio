
'use client';

import { useState, useEffect, useRef } from 'react';
import type { AdventurePost, User, Comment } from '@/lib/types';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Button } from '@/components/ui/button';
import { Card, CardHeader, CardContent } from '@/components/ui/card';
import { Heart, MessageCircle, MoreHorizontal, Loader2 } from 'lucide-react';
import LoginPromptDialog from '../auth/login-prompt-dialog';
import FormattedDate from '../FormattedDate';
import { placeholderImages } from '@/lib/placeholder-images';
import { useAuth } from '@/hooks/use-auth.tsx';
import { useToast } from '@/hooks/use-toast';
import { toggleLike, addComment } from '@/app/actions';
import { cn } from '@/lib/utils';
import { Textarea } from '../ui/textarea';
import { collection, query, where, onSnapshot } from 'firebase/firestore';
import { db } from '@/lib/firebase';
import CommentCard from './comment-card';
import Link from 'next/link';
import QuickCommentSheet from './quick-comment-sheet';

interface PostCardProps {
  post: AdventurePost;
  isDetailPage?: boolean;
  onCommentClick?: () => void;
}

export default function PostCard({ post, isDetailPage = false, onCommentClick }: PostCardProps) {
  const { user } = useAuth();
  const { toast } = useToast();
  const [isLiking, setIsLiking] = useState(false);

  const authorImageHint = placeholderImages.find(p => p.imageUrl === post.author.photoURL)?.imageHint || 'profile person';
  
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
  
  const handleFeatureNotImplemented = () => {
    toast({
      title: "Coming Soon!",
      description: "This feature is under construction.",
    });
  };

  const CommentButton = () => {
    const buttonContent = (
        <>
            <MessageCircle className="w-5 h-5" />
            <span className="text-sm">{post.commentCount}</span>
        </>
    );

    if (isDetailPage) {
        return (
            <Button variant="ghost" size="sm" className="flex items-center gap-2 text-muted-foreground" onClick={onCommentClick}>
                {buttonContent}
            </Button>
        );
    }
    
    if (!user) {
        return (
            <LoginPromptDialog>
                <Button variant="ghost" size="sm" className="flex items-center gap-2 text-muted-foreground">
                    {buttonContent}
                </Button>
            </LoginPromptDialog>
        )
    }

    return (
        <QuickCommentSheet post={post}>
            <Button variant="ghost" size="sm" className="flex items-center gap-2 text-muted-foreground">
                {buttonContent}
            </Button>
        </QuickCommentSheet>
    );
  };

  const actionButtons = (
     <div className="flex items-center gap-4">
      <Button variant="ghost" size="sm" className="flex items-center gap-2 text-muted-foreground" onClick={handleLike} disabled={isLiking}>
        <Heart className={cn("w-5 h-5", isLiked && "text-red-500 fill-current")} />
        <span className="text-sm">{post.likeCount}</span>
      </Button>
      <CommentButton />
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
        <CommentButton />
    </div>
  );
  
  const postContent = (
     <>
        <CardHeader className="flex flex-row items-start gap-3 p-4">
            <Link href={`/profile/${post.author.username || post.author.uid}`}>
                <Avatar>
                    <AvatarImage src={post.author.photoURL} alt={post.author.name} data-ai-hint={authorImageHint} />
                    <AvatarFallback>{post.author.name.charAt(0)}</AvatarFallback>
                </Avatar>
            </Link>
            <div className="flex flex-col flex-grow">
                <div className="flex justify-between items-start">
                    <div className="flex items-center gap-2 flex-wrap">
                        <Link href={`/profile/${post.author.username || post.author.uid}`}>
                            <span className="font-semibold hover:underline cursor-pointer">{post.author.name}</span>
                        </Link>
                        {post.author.username && <span className="text-sm text-muted-foreground">@{post.author.username}</span>}
                         <span className="text-sm text-muted-foreground">·</span>
                         <Link href={`/social/${post.id}`} className="text-sm text-muted-foreground hover:underline">
                            {post.createdAt && typeof post.createdAt !== 'object' && (
                                <FormattedDate dateString={post.createdAt as string} />
                            )}
                            {post.createdAt && typeof post.createdAt === 'object' && (
                                <FormattedDate dateString={{ toDate: () => (post.createdAt as any).toDate() }} />
                            )}
                         </Link>
                    </div>
                    {user ? (
                         <Button variant="ghost" size="icon" className="w-8 h-8 text-muted-foreground -mt-1" onClick={handleFeatureNotImplemented}>
                            <MoreHorizontal className="w-4 h-4" />
                         </Button>
                    ) : (
                    <LoginPromptDialog>
                         <Button variant="ghost" size="icon" className="w-8 h-8 text-muted-foreground -mt-1">
                            <MoreHorizontal className="w-4 h-4" />
                         </Button>
                    </LoginPromptDialog>
                    )}
                </div>
                 <p className="text-sm">{post.caption}</p>
            </div>
        </CardHeader>
         <CardContent className="flex flex-col items-start gap-4 p-4 pt-0">
             {isDetailPage && post.createdAt && (
                <div className="w-full pl-12">
                  {post.createdAt && typeof post.createdAt !== 'object' && (
                    <span className="text-xs text-muted-foreground hover:underline">
                      <FormattedDate dateString={post.createdAt as string} format="h:mm a · MMM d, yyyy" />
                    </span>
                  )}
                  {post.createdAt && typeof post.createdAt === 'object' && (
                      <span className="text-xs text-muted-foreground hover:underline">
                        <FormattedDate dateString={{ toDate: () => (post.createdAt as any).toDate() }} format="h:mm a · MMM d, yyyy" />
                      </span>
                  )}
                </div>
             )}
            <div className="flex items-center justify-between w-full border-t pt-4 pl-12">
                {user ? actionButtons : guestActionButtons}
            </div>
        </CardContent>
    </>
  );

  return (
    <div className="border-b">
        <Card className="rounded-none shadow-none border-0">
             {postContent}
        </Card>
    </div>
  );
}
