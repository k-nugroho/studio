
'use client';

import { useState, useEffect, useRef } from 'react';
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetTrigger } from '@/components/ui/sheet';
import type { AdventurePost, Comment, User } from '@/lib/types';
import { Loader2 } from 'lucide-react';
import { db } from '@/lib/firebase';
import { collection, query, where, onSnapshot } from 'firebase/firestore';
import AdventureCard from './adventure-card';
import PostCard from './post-card';
import CommentCard from './comment-card';
import { useAuth } from '@/hooks/use-auth.tsx';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Textarea } from '@/components/ui/textarea';
import { Button } from '@/components/ui/button';
import { useToast } from '@/hooks/use-toast';
import { addComment } from '@/app/actions';
import { ScrollArea } from '../ui/scroll-area';

interface QuickCommentSheetProps {
  post: AdventurePost;
  children: React.ReactNode;
}

export default function QuickCommentSheet({ post, children }: QuickCommentSheetProps) {
  const [open, setOpen] = useState(false);
  const [comments, setComments] = useState<Comment[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [isCommenting, setIsCommenting] = useState(false);
  const [commentText, setCommentText] = useState('');
  const [replyingTo, setReplyingTo] = useState<User | null>(null);

  const { user } = useAuth();
  const { toast } = useToast();
  const commentInputRef = useRef<HTMLTextAreaElement>(null);

  useEffect(() => {
    if (!open) return;
    
    setIsLoading(true);
    const q = query(collection(db, "comments"), where("postId", "==", post.id));
    const unsubscribe = onSnapshot(q, (snapshot) => {
        const fetchedComments = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Comment));
        fetchedComments.sort((a, b) => {
            const dateA = a.createdAt ? (a.createdAt as any).toDate() : new Date(0);
            const dateB = b.createdAt ? (b.createdAt as any).toDate() : new Date(0);
            return dateA.getTime() - dateB.getTime();
        });
        setComments(fetchedComments);
        setIsLoading(false);
    });
    
    return () => unsubscribe();
  }, [post.id, open]);

  const handleCommentSubmit = async () => {
    if (!user || !commentText || !post) return;
    setIsCommenting(true);
    try {
        await addComment(post.id, user, commentText, replyingTo?.username);
        setCommentText('');
        setReplyingTo(null);
        toast({ title: "Comment posted!" });
    } catch (error) {
        toast({ variant: 'destructive', title: 'Error', description: 'Could not post comment.' });
    } finally {
        setIsCommenting(false);
    }
  };
  
  const handleReply = (commentAuthor: User) => {
      setReplyingTo(commentAuthor);
      if (commentAuthor.username) {
          setCommentText(`@${commentAuthor.username} `);
      }
      commentInputRef.current?.focus();
  };

  const PostComponent = (post.type === 'photo' || post.type === 'video') ? AdventureCard : PostCard;

  return (
    <Sheet open={open} onOpenChange={setOpen}>
      <SheetTrigger asChild>{children}</SheetTrigger>
      <SheetContent side="bottom" className="h-[90vh] flex flex-col p-0">
        <SheetHeader className="p-4 border-b">
          <SheetTitle>Post by {post.author.name}</SheetTitle>
        </SheetHeader>
        <ScrollArea className="flex-1">
          <PostComponent post={post} isDetailPage={true} onCommentClick={() => commentInputRef.current?.focus()} />
          
          {isLoading ? (
             <div className="w-full flex justify-center py-4 border-t">
                <Loader2 className="w-5 h-5 animate-spin text-muted-foreground" />
             </div>
          ) : comments.length > 0 ? (
            <div className="w-full space-y-0 border-t">
                {comments.map((comment, index) => 
                    <CommentCard 
                        key={comment.id} 
                        comment={comment} 
                        onReply={handleReply} 
                        isLast={index === comments.length - 1}
                    />
                )}
            </div>
          ) : (
            <p className="text-center text-muted-foreground py-8">No comments yet.</p>
          )}

        </ScrollArea>
        {user && (
          <div className="p-4 border-t flex items-start gap-3 bg-background">
              <Avatar className="w-10 h-10">
                  <AvatarImage src={user?.photoURL} />
                  <AvatarFallback>{user?.name.charAt(0)}</AvatarFallback>
              </Avatar>
              <div className="flex-grow space-y-2">
                   {replyingTo && (
                      <p className="text-xs text-muted-foreground">
                          Replying to <span className="text-primary">@{replyingTo.username}</span>
                      </p>
                  )}
                  <Textarea 
                      ref={commentInputRef}
                      placeholder="Post your reply"
                      value={commentText}
                      onChange={(e) => setCommentText(e.target.value)}
                      rows={1}
                      className="resize-none"
                  />
                  <div className="flex justify-end">
                      <Button size="sm" onClick={handleCommentSubmit} disabled={isCommenting || !commentText}>
                          {isCommenting && <Loader2 className="w-4 h-4 animate-spin mr-2" />}
                          Reply
                      </Button>
                  </div>
              </div>
          </div>
        )}
      </SheetContent>
    </Sheet>
  );
}
