
'use client';

import { useState, useEffect } from 'react';
import AdventureCard from './adventure-card';
import { Loader2 } from 'lucide-react';
import { collection, onSnapshot, query, orderBy } from 'firebase/firestore';
import { db } from '@/lib/firebase';
import type { AdventurePost } from '@/lib/types';
import PostCard from './post-card';


export default function CommunityFeed() {
  const [posts, setPosts] = useState<AdventurePost[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    setIsLoading(true);
    const q = query(collection(db, "adventurePosts"), orderBy("lastActivityAt", "desc"));
    
    const unsubscribe = onSnapshot(q, (snapshot) => {
      const postsData = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as AdventurePost));
      
      // Fallback sorting for older posts that might not have lastActivityAt
      postsData.sort((a, b) => {
        const dateA = a.lastActivityAt ? (a.lastActivityAt as any).toDate() : (a.createdAt as any).toDate();
        const dateB = b.lastActivityAt ? (b.lastActivityAt as any).toDate() : (b.createdAt as any).toDate();
        return dateB.getTime() - dateA.getTime();
      });

      setPosts(postsData);
      setIsLoading(false);
    }, (error) => {
      console.error("Error fetching community feed:", error);
      setIsLoading(false);
    });

    return () => unsubscribe();
  }, []);

  if (isLoading) {
    return (
      <div className="flex justify-center items-center h-64">
        <Loader2 className="w-8 h-8 animate-spin text-primary" />
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-0">
        {posts.length > 0 ? (
        posts.map((post) => {
            if (post.type === 'photo' || post.type === 'video') {
                return <AdventureCard key={post.id} post={post} />;
            }
            return <PostCard key={post.id} post={post} />;
        })
        ) : (
        <p className="text-center text-muted-foreground py-16">No adventure posts yet. Be the first!</p>
        )}
    </div>
  );
}
