

'use client';

import { useState, useEffect } from 'react';
import { notFound, useRouter } from 'next/navigation';
import type { AdventurePost } from '@/lib/types';
import { Loader2, ArrowLeft } from 'lucide-react';
import { db } from '@/lib/firebase';
import { doc, getDoc } from 'firebase/firestore';
import AdventureCard from '@/components/community/adventure-card';
import PostCard from '@/components/community/post-card';
import { Button } from '@/components/ui/button';
import React from 'react';

function PostDetailClient({ postId }: { postId: string }) {
    const [post, setPost] = useState<AdventurePost | null>(null);
    const [isLoading, setIsLoading] = useState(true);
    const router = useRouter();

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
            }
            setIsLoading(false);
        };

        fetchPost();
    }, [postId]);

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
            <PostComponent post={post} isDetailPage={true} />
        </div>
    );
}


export default function PostDetailPage({ params }: { params: { postId: string } }) {
  const resolvedParams = React.use(params);
  return <PostDetailClient postId={resolvedParams.postId} />;
}
