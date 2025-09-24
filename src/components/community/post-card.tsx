
'use client';

import type { AdventurePost } from '@/lib/types';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Button } from '@/components/ui/button';
import { Card, CardHeader } from '@/components/ui/card';
import { Heart, MessageCircle, Share2, MoreHorizontal } from 'lucide-react';
import LoginPromptDialog from '../auth/login-prompt-dialog';
import FormattedDate from '../FormattedDate';
import { placeholderImages } from '@/lib/placeholder-images';
import { useAuth } from '@/hooks/use-auth';
import { useToast } from '@/hooks/use-toast';

interface PostCardProps {
  post: AdventurePost;
}

export default function PostCard({ post }: PostCardProps) {
  const { user } = useAuth();
  const { toast } = useToast();
  const authorImageHint = placeholderImages.find(p => p.imageUrl === post.author.photoURL)?.imageHint || 'profile person';
  
  const handleFeatureNotImplemented = () => {
    toast({
      title: "Coming Soon!",
      description: "This feature is under construction.",
    });
  };

  const actionButtons = (
     <div className="flex items-center gap-4">
      <Button variant="ghost" size="sm" className="flex items-center gap-2 text-muted-foreground" onClick={handleFeatureNotImplemented}>
        <Heart className="w-5 h-5" />
        <span className="text-sm">{post.likeCount}</span>
      </Button>
      <Button variant="ghost" size="sm" className="flex items-center gap-2 text-muted-foreground" onClick={handleFeatureNotImplemented}>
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
  );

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
                            {typeof post.createdAt === 'string' && post.createdAt && <span className="text-xs text-muted-foreground"> · <FormattedDate dateString={post.createdAt} format="MMM d" /></span>}
                        </div>
                        <LoginPromptDialog>
                             <Button variant="ghost" size="icon" className="w-8 h-8 text-muted-foreground">
                                <MoreHorizontal className="w-4 h-4" />
                             </Button>
                        </LoginPromptDialog>
                    </div>
                     <p className="text-sm">{post.caption}</p>
                </div>
            </CardHeader>
             <CardHeader className="flex flex-col items-start gap-4 p-4 pt-0 pl-16">
                <div className="flex items-center justify-between w-full">
                    {user ? actionButtons : guestActionButtons}
                </div>
            </CardHeader>
        </Card>
    </div>
  );
}
