
'use client';

import { useState, useEffect } from 'react';
import AdventureCard from './adventure-card';
import { Loader2 } from 'lucide-react';
import { collection, onSnapshot, query, orderBy } from 'firebase/firestore';
import { db } from '@/lib/firebase';
import type { AdventurePost } from '@/lib/types';


export default function CommunityFeed() {
  const [posts, setPosts] = useState<AdventurePost[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    setIsLoading(true);
    // Removed orderBy to prevent index error on fresh projects.
    const q = query(collection(db, "adventurePosts"));
    
    const unsubscribe = onSnapshot(q, (snapshot) => {
      const postsData = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as AdventurePost));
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
    <div className="container max-w-2xl mx-auto">
      <div className="flex flex-col gap-8">
        {posts.length > 0 ? (
          posts.map((post) => (
            <AdventureCard key={post.id} post={post} />
          ))
        ) : (
          <p className="text-center text-muted-foreground py-16">No adventure posts yet. Be the first!</p>
        )}
      </div>
    </div>
  );
}
