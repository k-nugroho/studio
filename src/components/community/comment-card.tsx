
'use client';

import type { Comment, User } from '@/lib/types';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import FormattedDate from '../FormattedDate';
import { Button } from '../ui/button';
import { Heart, MessageCircle } from 'lucide-react';
import { useAuth } from '@/hooks/use-auth.tsx';
import { useState } from 'react';
import { useToast } from '@/hooks/use-toast';
import { toggleCommentLike } from '@/app/actions';
import { cn } from '@/lib/utils';
import LoginPromptDialog from '../auth/login-prompt-dialog';

interface CommentCardProps {
    comment: Comment;
    onReply: (author: User) => void;
    isLast?: boolean;
}

export default function CommentCard({ comment, onReply, isLast = false }: CommentCardProps) {
    const { user } = useAuth();
    const { toast } = useToast();
    const [isLiking, setIsLiking] = useState(false);
    
    const isLiked = user && comment.likes?.includes(user.uid);
    const likeCount = comment.likeCount || 0;

    const handleLike = async () => {
        if (!user) return;
        setIsLiking(true);
        try {
            await toggleCommentLike(comment.id, user.uid, !!isLiked);
        } catch (error) {
            toast({ variant: 'destructive', title: 'Error', description: 'Could not update like.' });
        } finally {
            setIsLiking(false);
        }
    }
    
    const actionButtons = (
        <div className="flex items-center -ml-2">
            <Button variant="ghost" size="sm" className="flex items-center gap-1 text-muted-foreground" onClick={() => onReply(comment.author as User)}>
                <MessageCircle className="w-4 h-4" />
            </Button>
            <Button variant="ghost" size="sm" className="flex items-center gap-1 text-muted-foreground" onClick={handleLike} disabled={isLiking}>
                <Heart className={cn("w-4 h-4", isLiked && "text-red-500 fill-current")} />
                {likeCount > 0 && <span className="text-xs">{likeCount}</span>}
            </Button>
        </div>
    );
    
    const guestActionButtons = (
        <div className="flex items-center -ml-2">
            <LoginPromptDialog>
                <Button variant="ghost" size="sm" className="flex items-center gap-1 text-muted-foreground">
                    <MessageCircle className="w-4 h-4" />
                </Button>
            </LoginPromptDialog>
            <LoginPromptDialog>
                 <Button variant="ghost" size="sm" className="flex items-center gap-1 text-muted-foreground">
                    <Heart className="w-4 h-4" />
                    {likeCount > 0 && <span className="text-xs">{likeCount}</span>}
                </Button>
            </LoginPromptDialog>
        </div>
    );

    return (
        <div className="flex items-start gap-3 p-4 border-b">
            <div className="flex flex-col items-center flex-shrink-0">
                <Avatar className="w-10 h-10 border">
                    <AvatarImage src={comment.author.photoURL} alt={comment.author.name} />
                    <AvatarFallback>{comment.author.name?.charAt(0) || 'U'}</AvatarFallback>
                </Avatar>
                {!isLast && <div className="w-0.5 grow bg-border mt-2"></div>}
            </div>

            <div className="flex-grow">
                <div className="flex items-center gap-2">
                    <span className="font-semibold text-sm">{comment.author.name}</span>
                    <span className="text-sm text-muted-foreground">@{comment.author.username}</span>
                    <span className="text-xs text-muted-foreground">·</span>
                    {comment.createdAt && (
                         <span className="text-xs text-muted-foreground hover:underline">
                            <FormattedDate dateString={{ toDate: () => (comment.createdAt as any).toDate() }} />
                         </span>
                    )}
                </div>
                 {comment.replyingTo && (
                    <p className="text-sm text-muted-foreground">
                        Replying to <span className="text-primary">@{comment.replyingTo}</span>
                    </p>
                )}
                <p className="text-sm">{comment.text}</p>

                {user ? actionButtons : guestActionButtons}
            </div>
        </div>
    )
}
