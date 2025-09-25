

'use client';

import { useState, useEffect, useRef } from 'react';
import { notFound, useRouter } from 'next/navigation';
import type { AdventurePost, Comment, User } from '@/lib/types';
import { Loader2, ArrowLeft } from 'lucide-react';
import { db } from '@/lib/firebase';
import { doc, getDoc, collection, query, where, onSnapshot } from 'firebase/firestore';
import AdventureCard from '@/components/community/adventure-card';
import PostCard from '@/components/community/post-card';
import { Button } from '@/components/ui/button';
import React from 'react';
import { Card, CardContent } from '@/components/ui/card';
import CommentCard from '@/components/community/comment-card';
import { useAuth } from '@/hooks/use-auth.tsx';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Textarea } from '@/components/ui/textarea';
import { useToast } from '@/hooks/use-toast';
import { addComment } from '@/app/actions';

function PostDetailClient({ postId }: { postId: string }) {
    const [post, setPost] = useState<AdventurePost | null>(null);
    const [comments, setComments] = useState<Comment[]>([]);
    const [isLoading, setIsLoading] = useState(true);
    const [isCommenting, setIsCommenting] = useState(false);
    const [commentText, setCommentText] = useState('');
    const [replyingTo, setReplyingTo] = useState<User | null>(null);
    
    const router = useRouter();
    const { user } = useAuth();
    const { toast } = useToast();
    const commentInputRef = useRef<HTMLTextAreaElement>(null);


    useEffect(() => {
        if (!postId) {
            setIsLoading(false);
            return;
        }

        const fetchPost = async () => {
            const docRef = doc(db, 'adventurePosts', postId);
            const docSnap = await getDoc(docRef);

            if (docSnap.exists()) {
                setPost({ id: docSnap.id, ...docSnap.data() } as AdventurePost);
            } else {
                 setPost(null);
            }
            setIsLoading(false);
        };

        fetchPost();

        const q = query(collection(db, "comments"), where("postId", "==", postId));
        const unsubscribe = onSnapshot(q, (snapshot) => {
            const fetchedComments = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Comment));
            fetchedComments.sort((a, b) => {
                const dateA = a.createdAt ? (a.createdAt as any).toDate() : new Date(0);
                const dateB = b.createdAt ? (b.createdAt as any).toDate() : new Date(0);
                return dateA.getTime() - dateB.getTime();
            });
            setComments(fetchedComments);
        });
        
        return () => unsubscribe();

    }, [postId]);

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

    if (isLoading) {
        return <div className="flex justify-center items-center h-64"><Loader2 className="w-8 h-8 animate-spin text-primary" /></div>;
    }

    if (!post) {
        notFound();
    }
    
    const PostComponent = (post.type === 'photo' || post.type === 'video') ? AdventureCard : PostCard;

    return (
        <div className="border rounded-lg">
             <div className="p-4 border-b flex items-center gap-4">
                <Button variant="ghost" size="icon" onClick={() => router.back()}>
                    <ArrowLeft className="w-5 h-5" />
                </Button>
                <h2 className="text-xl font-bold">Post</h2>
            </div>
            <PostComponent post={post} isDetailPage={true} onCommentClick={() => commentInputRef.current?.focus()} />

            {/* Comment Input Section */}
             {user && (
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
            
            {/* Comments List */}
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
            {isLoading && (
               <div className="w-full flex justify-center py-4 border-t">
                  <Loader2 className="w-5 h-5 animate-spin text-muted-foreground" />
               </div>
            )}
        </div>
    );
}


export default function PostDetailPage({ params }: { params: { postId: string } }) {
  const resolvedParams = React.use(params);
  return <PostDetailClient postId={resolvedParams.postId} />;
}
