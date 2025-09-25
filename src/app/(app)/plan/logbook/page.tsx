
'use client';

import Link from "next/link";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import Image from "next/image";
import { Button } from "@/components/ui/button";
import { Plus, Loader2 } from "lucide-react";
import FormattedDate from "@/components/FormattedDate";
import { placeholderImages } from "@/lib/placeholder-images";
import { Separator } from "@/components/ui/separator";
import { useState, useEffect } from "react";
import { useAuth } from "@/hooks/use-auth.tsx";
import { db } from "@/lib/firebase";
import { collection, query, where, onSnapshot } from "firebase/firestore";
import type { AdventurePost } from "@/lib/types";

export default function LogbookPage() {
  const { user, isLoading: isAuthLoading } = useAuth();
  const [posts, setPosts] = useState<AdventurePost[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    if (!user) {
        if (!isAuthLoading) setIsLoading(false);
        return;
    }
    const q = query(collection(db, "adventurePosts"), where("author.uid", "==", user.uid));
    
    const safeGetDate = (dateValue: any): Date => {
      if (!dateValue) return new Date(0);
      if (typeof dateValue.toDate === 'function') {
        return dateValue.toDate();
      }
      if (typeof dateValue === 'string' || typeof dateValue === 'number') {
        const d = new Date(dateValue);
        if (!isNaN(d.getTime())) return d;
      }
      return new Date(0);
    }

    const unsubscribe = onSnapshot(q, (snapshot) => {
        const userPosts = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as AdventurePost))
            .sort((a, b) => {
                const dateA = safeGetDate(a.createdAt);
                const dateB = safeGetDate(b.createdAt);
                return dateB.getTime() - dateA.getTime();
            });
        setPosts(userPosts);
        setIsLoading(false);
    });
    return () => unsubscribe();
  }, [user, isAuthLoading]);

  if (isLoading || isAuthLoading) {
      return (
          <div className="flex justify-center items-center h-64">
              <Loader2 className="w-8 h-8 animate-spin text-primary" />
          </div>
      );
  }

  const adventureLogs = posts.filter(p => p.adventureLogId);

  return (
    <div className="space-y-8">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold">My Adventure Logs</h1>
          <p className="text-muted-foreground">
            A collection of all your recorded journeys.
          </p>
        </div>
        <Button asChild>
            <Link href="/plan/logbook/add">
              <Plus className="w-4 h-4 mr-2" />
              New Adventure
            </Link>
        </Button>
      </div>

      <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
        {adventureLogs.map((post) => {
          const imageHint = post.mediaURL ? placeholderImages.find(p => p.imageUrl === post.mediaURL)?.imageHint || 'mountain landscape' : '';
          return (
            <Card key={post.id} className="overflow-hidden">
                {post.adventureLogId && (
                  <Link href={`/plan/logbook/${post.adventureLogId}`}>
                    <div className="relative aspect-video">
                      {post.mediaURL && <Image src={post.mediaURL} alt={post.caption} fill className="object-cover" data-ai-hint={imageHint} />}
                      <div className="absolute inset-0 bg-gradient-to-t from-black/70 to-transparent" />
                      <div className="absolute bottom-4 left-4 text-white">
                          <h3 className="font-bold text-lg leading-tight">Trip to Puncak</h3>
                          <p className="text-xs"><FormattedDate dateString={post.createdAt as string} format="PPP" /></p>
                      </div>
                    </div>
                    {post.routeStats && (
                        <>
                           <CardContent className="p-4 space-y-2">
                               <p className="text-sm text-muted-foreground line-clamp-2">{post.caption}</p>
                                <div className="flex items-center justify-between text-xs text-muted-foreground pt-2">
                                    <div className="flex flex-col items-center">
                                        <span className="font-bold text-base text-foreground">{post.routeStats.distanceKm}</span>
                                        <span className="text-xs">km</span>
                                    </div>
                                    <div className="flex flex-col items-center">
                                        <span className="font-bold text-base text-foreground">{post.routeStats.durationMin}</span>
                                        <span className="text-xs">min</span>
                                    </div>
                                    <div className="flex flex-col items-center">
                                        <span className="font-bold text-base text-foreground">{post.routeStats.avgKph}</span>
                                        <span className="text-xs">km/h avg</span>
                                    </div>
                                </div>
                            </CardContent>
                        </>
                    )}
                  </Link>
                )}
            </Card>
        )})}
      </div>
       {adventureLogs.length === 0 && (
         <Card>
            <CardContent className="p-12 text-center text-muted-foreground">
                You haven't logged any adventures yet.
            </CardContent>
        </Card>
       )}
    </div>
  );
}
