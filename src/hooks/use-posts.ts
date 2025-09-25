
'use client';

import { useState, useCallback, useEffect } from 'react';
import {
  collection,
  query,
  orderBy,
  startAfter,
  limit,
  getDocs,
  where,
  type DocumentData,
  type Query,
  type QueryDocumentSnapshot,
} from 'firebase/firestore';
import { db } from '@/lib/firebase';
import type { AdventurePost } from '@/lib/types';

const POSTS_PER_PAGE = 5;

export function usePosts(userId?: string) {
  const [posts, setPosts] = useState<AdventurePost[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [lastDoc, setLastDoc] = useState<QueryDocumentSnapshot<DocumentData> | null>(null);
  const [hasMore, setHasMore] = useState(true);

  const loadPosts = useCallback(async (initialLoad = false) => {
    if (isLoading || (!initialLoad && !hasMore)) return;

    setIsLoading(true);

    try {
      let q: Query<DocumentData>;
      const postsCollection = collection(db, 'adventurePosts');
      
      const constraints = [
        orderBy('lastActivityAt', 'desc'),
        limit(POSTS_PER_PAGE)
      ];

      if (userId) {
        constraints.unshift(where('author.uid', '==', userId));
      }

      if (!initialLoad && lastDoc) {
        constraints.push(startAfter(lastDoc));
      }
      
      q = query(postsCollection, ...constraints.map(c => c as any));

      const documentSnapshots = await getDocs(q);

      const newPosts = documentSnapshots.docs.map(doc => ({
        id: doc.id,
        ...doc.data(),
      })) as AdventurePost[];

      const lastVisible = documentSnapshots.docs[documentSnapshots.docs.length - 1];
      setLastDoc(lastVisible);

      setPosts(prevPosts => initialLoad ? newPosts : [...prevPosts, ...newPosts]);
      
      if (documentSnapshots.docs.length < POSTS_PER_PAGE) {
        setHasMore(false);
      }

    } catch (error) {
      console.error("Error fetching posts:", error);
    } finally {
      setIsLoading(false);
    }
  }, [isLoading, hasMore, lastDoc, userId]);


  const loadMorePosts = useCallback(() => {
    if(!isLoading && hasMore) {
        loadPosts();
    }
  }, [isLoading, hasMore, loadPosts]);

  // Initial load
  useEffect(() => {
    loadPosts(true);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [userId]); // Re-run only when userId changes

  return { posts, isLoading, loadMorePosts, hasMore, setPosts };
}
