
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
import { useAuth } from '@/hooks/use-auth';
import { useToast } from '@/hooks/use-toast';
import { toggleLike, addComment } from '@/app/actions';
import { cn } from '@/lib/utils';
import { Textarea } from '../ui/textarea';
import { collection, query, where, onSnapshot } from 'firebase/firestore';
import { db } from '@/lib/firebase';
import CommentCard from './comment-card';
import Link from 'next/link';

interface PostCardProps {
  post: AdventurePost;
  isDetailPage?: boolean;
}

export default function PostCard({ post, isDetailPage = false }: PostCardProps) {
  const { user } = useAuth();
  const { toast } = useToast();
  const [isLiking, setIsLiking] = useState(false);
  const [isCommenting, setIsCommenting] = useState(false);
  const [showCommentInput, setShowCommentInput] = useState(isDetailPage);
  const [commentText, setCommentText] = useState('');
  const [replyingTo, setReplyingTo] = useState<User | null>(null);
  const [comments, setComments] = useState<Comment[]>([]);
  const [isLoadingComments, setIsLoadingComments] = useState(false);
  const commentInputRef = useRef<HTMLTextAreaElement>(null);

  useEffect(() => {
    if (!post.id) return;
    if (!isDetailPage) return;
    
    setIsLoadingComments(true);
    const q = query(collection(db, "comments"), where("postId", "==", post.id));
    const unsubscribe = onSnapshot(q, (snapshot) => {
        const fetchedComments = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Comment));
        fetchedComments.sort((a, b) => {
            const dateA = a.createdAt ? (a.createdAt as any).toDate() : new Date(0);
            const dateB = b.createdAt ? (b.createdAt as any).toDate() : new Date(0);
            return dateA.getTime() - dateB.getTime();
        });
        setComments(fetchedComments);
        setIsLoadingComments(false);
    });
    return () => unsubscribe();
  }, [post.id, isDetailPage]);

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

  const handleCommentSubmit = async () => {
      if (!user || !commentText) return;
      setIsCommenting(true);
      try {
          await addComment(post.id, user, commentText, replyingTo?.username);
          setCommentText('');
          setReplyingTo(null);
          if (!isDetailPage) {
            setShowCommentInput(false);
          }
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
    setShowCommentInput(true);
    commentInputRef.current?.focus();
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
    </div>
  );
  
  const postContent = (
     <>
        <CardHeader className="flex flex-row items-start gap-3 p-4">
            <Link href={`/profile/${post.author.username}`}>
                <Avatar>
                    <AvatarImage src={post.author.photoURL} alt={post.author.name} data-ai-hint={authorImageHint} />
                    <AvatarFallback>{post.author.name.charAt(0)}</AvatarFallback>
                </Avatar>
            </Link>
            <div className="flex flex-col flex-grow">
                <div className="flex justify-between items-start">
                    <div className="flex items-center gap-2 flex-wrap">
                        <Link href={`/profile/${post.author.username}`}>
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

  const commentsSection = (
    <CardContent className="p-0">
          {showCommentInput && user && (
              <div className="p-4 border-t flex items-start gap-3">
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
           {comments.length > 0 && (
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
          )}
          {isLoadingComments && (
              <div className="w-full flex justify-center py-4 border-t">
                  <Loader2 className="w-5 h-5 animate-spin text-muted-foreground" />
              </div>
          )}
    </CardContent>
  );

  return (
    <div className="border-b">
        <Card className="rounded-none shadow-none border-0">
             {isDetailPage ? (
                <>
                  {postContent}
                  {commentsSection}
                </>
             ) : (
                postContent
             )}
        </Card>
    </div>
  );
}
