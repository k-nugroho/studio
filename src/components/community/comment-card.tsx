
'use client';

import type { Comment } from '@/lib/types';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import FormattedDate from '../FormattedDate';

interface CommentCardProps {
    comment: Comment;
}

export default function CommentCard({ comment }: CommentCardProps) {

    return (
        <div className="flex items-start gap-3">
            <Avatar className="w-8 h-8 border">
                <AvatarImage src={comment.author.photoURL} alt={comment.author.name} />
                <AvatarFallback>{comment.author.name?.charAt(0) || 'U'}</AvatarFallback>
            </Avatar>
            <div className="flex-grow bg-muted/50 rounded-lg px-3 py-2">
                <div className="flex items-center gap-2">
                    <span className="font-semibold text-sm">{comment.author.name}</span>
                    {comment.createdAt && (
                         <span className="text-xs text-muted-foreground">· <FormattedDate dateString={{ toDate: () => (comment.createdAt as any).toDate() }} /></span>
                    )}
                </div>
                <p className="text-sm">{comment.text}</p>
            </div>
        </div>
    )
}
