
'use client';

import { useEffect } from 'react';
import AdventureCard from './adventure-card';
import { Loader2 } from 'lucide-react';
import PostCard from './post-card';
import { usePosts } from '@/hooks/use-posts';
import { useIntersectionObserver } from '@/hooks/use-intersection-observer';

export default function CommunityFeed() {
  const { posts, isLoading, loadMorePosts, hasMore } = usePosts();
  const { ref } = useIntersectionObserver({ onIntersect: loadMorePosts });

  if (isLoading && posts.length === 0) {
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
        <p className="text-center text-muted-foreground py-16">
          No adventure posts yet. Be the first!
        </p>
      )}

      {hasMore && (
        <div ref={ref} className="flex justify-center items-center h-24">
          <Loader2 className="w-8 h-8 animate-spin text-primary" />
        </div>
      )}
    </div>
  );
}
