
'use client';

import { useState, useEffect, useRef } from 'react';
import Image from 'next/image';
import type { AdventurePost, User, Comment } from '@/lib/types';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader } from '@/components/ui/card';
import { Separator } from '@/components/ui/separator';
import { Heart, MessageCircle, MapPin, MoreHorizontal } from 'lucide-react';
import LoginPromptDialog from '../auth/login-prompt-dialog';
import FormattedDate from '../FormattedDate';
import { placeholderImages } from '@/lib/placeholder-images';
import { useAuth } from '@/hooks/use-auth';
import { useToast } from '@/hooks/use-toast';
import { toggleLike, addComment } from '@/app/actions';
import { Textarea } from '../ui/textarea';
import { Loader2 } from 'lucide-react';
import { cn } from '@/lib/utils';
import { collection, onSnapshot, query, where } from 'firebase/firestore';
import { db } from '@/lib/firebase';
import CommentCard from './comment-card';
import Link from 'next/link';

interface AdventureCardProps {
  post: AdventurePost;
  isDetailPage?: boolean;
}

export default function AdventureCard({ post, isDetailPage = false }: AdventureCardProps) {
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
  )
  
  const postHeader = (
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
  );
  
  const postContent = (
    <>
      {postHeader}
      {post.mediaURL && (
          <CardContent className="p-0 pl-4 pr-4">
            <Link href={`/social/${post.id}`} className="block">
              <div className="relative rounded-lg border overflow-hidden">
                <Image
                    src={post.mediaURL}
                    alt={post.caption}
                    width={500}
                    height={500}
                    className="object-contain w-full h-auto"
                    data-ai-hint={postImageHint}
                />
              </div>
            </Link>
          </CardContent>
      )}
      {isDetailPage && post.createdAt && (
        <CardContent className='p-4'>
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
        </CardContent>
      )}
      {post.routeStats && (
          <CardContent className="p-4 pt-0">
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
      <CardContent className="flex flex-col items-start gap-4 p-4 border-t">
          <div className="flex items-center justify-between w-full">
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
    <div className={cn(!isDetailPage && 'border-b')}>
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
