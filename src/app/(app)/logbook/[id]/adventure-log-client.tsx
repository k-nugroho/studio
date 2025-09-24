
'use client';

import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { UserPlus, Image as ImageIcon, Video, ThumbsUp, Loader2 } from "lucide-react";
import Image from "next/image";
import MapView from "@/components/plan/map-view";
import type { AdventurePost, User, SavedRoute } from "@/lib/types";
import { placeholderImages } from "@/lib/placeholder-images";
import { useEffect, useState } from "react";
import { db } from "@/lib/firebase";
import { collection, query, where, onSnapshot, doc, getDoc } from "firebase/firestore";
import Link from "next/link";

export function AdventureLogClient({ log }: { log: AdventurePost }) {
  const [route, setRoute] = useState<SavedRoute | null>(null);
  const [contributors, setContributors] = useState<User[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  // Example: Associated route might be stored in the adventure log, or derived.
  // For this mock, let's assume there's a related routeId if it exists.
  const routeId = log.id ? `route-${log.id.split('-')[1]}` : null;
  const waypoints = route ? route.mapPoints.split(',').map(p => p.trim()) : [];

  useEffect(() => {
    let unsubRoute: () => void = () => {};
    let unsubUsers: () => void = () => {};
    
    setIsLoading(true);

    if (routeId) {
      unsubRoute = onSnapshot(doc(db, "savedRoutes", routeId), (doc) => {
        if (doc.exists()) {
          setRoute({ id: doc.id, ...doc.data() } as SavedRoute);
        }
      });
    }

    // Mock contributors for now, as we don't have this data structure
    const fetchMockContributors = async () => {
        const q = query(collection(db, "users"), where('uid', 'in', ['user-2', 'user-3']));
        const snapshot = await getDocs(q);
        setContributors(snapshot.docs.map(d => d.data() as User));
    };
    
    fetchMockContributors();

    const timer = setTimeout(() => setIsLoading(false), 300);

    return () => {
        unsubRoute();
        clearTimeout(timer);
    }
  }, [routeId]);

  if (isLoading) {
      return <div className="flex justify-center items-center h-64"><Loader2 className="w-8 h-8 animate-spin text-primary" /></div>
  }

  const postAuthor = log.author;
  const coverImage = placeholderImages.find(i => i.id === 'adventure-log-1-cover');
  const coverImageHint = coverImage?.imageHint || 'mountain road';
  const authorImageHint = placeholderImages.find(i => i.imageUrl === postAuthor.photoURL)?.imageHint || 'profile person';

  return (
    <div className="space-y-6">
      <div className="relative h-64 w-full rounded-lg overflow-hidden">
        {coverImage && <Image src={coverImage.imageUrl} alt="Adventure cover" fill className="object-cover" data-ai-hint={coverImageHint} />}
        <div className="absolute inset-0 bg-gradient-to-t from-black/80 to-transparent" />
        <div className="absolute bottom-4 left-4 text-white">
          <h1 className="text-4xl font-bold">Trip to Puncak Bogor</h1>
          <p>A refreshing weekend ride to the highlands.</p>
        </div>
      </div>
      
      <Tabs defaultValue="detail">
        <TabsList>
          <TabsTrigger value="detail">Detail</TabsTrigger>
          <TabsTrigger value="feed">Feed</TabsTrigger>
          <TabsTrigger value="spots">Spots</TabsTrigger>
        </TabsList>
        
        <TabsContent value="detail" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Story</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-muted-foreground">
                Started the day early to beat the traffic. The air got cooler as we climbed, and the views were absolutely breathtaking. We stopped for some corn on the cob at the peak and enjoyed the scenery. The ride down was just as fun, with winding roads and lush green tea plantations on either side. A perfect short escape from the city hustle.
              </p>
            </CardContent>
          </Card>
           <div className="grid md:grid-cols-2 gap-6">
                <Card>
                    <CardHeader>
                        <CardTitle>Map Summary</CardTitle>
                    </CardHeader>
                    <CardContent>
                        <div className="h-64 bg-muted rounded-lg flex items-center justify-center overflow-hidden">
                           <MapView waypoints={waypoints} />
                        </div>
                    </CardContent>
                </Card>
                <Card>
                    <CardHeader className="flex flex-row items-center justify-between">
                        <CardTitle>Contributors</CardTitle>
                        <Button variant="outline" size="sm">
                            <UserPlus className="w-4 h-4 mr-2" />
                            Invite
                        </Button>
                    </CardHeader>
                    <CardContent className="space-y-4">
                        <Link href={`/profile/${postAuthor.username || postAuthor.uid}`} className="flex items-center gap-3">
                            <Avatar>
                                <AvatarImage src={postAuthor.photoURL} alt={postAuthor.name} data-ai-hint={authorImageHint}/>
                                <AvatarFallback>{postAuthor.name.charAt(0)}</AvatarFallback>
                            </Avatar>
                            <span>{postAuthor.name} (Owner)</span>
                        </Link>
                        {contributors.map(c => {
                            const contributorImageHint = placeholderImages.find(i => i.imageUrl === c.photoURL)?.imageHint || 'profile person';
                            return (
                                <Link href={`/profile/${c.username || c.uid}`} key={c.uid} className="flex items-center gap-3">
                                    <Avatar>
                                        <AvatarImage src={c.photoURL} alt={c.name} data-ai-hint={contributorImageHint}/>
                                        <AvatarFallback>{c.name.charAt(0)}</AvatarFallback>
                                    </Avatar>
                                    <span>{c.name}</span>
                                </Link>
                            )
                        })}
                    </CardContent>
                </Card>
           </div>
        </TabsContent>
        
        <TabsContent value="feed">
          <Card>
            <CardHeader>
                <CardTitle>Collaborative Feed</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
                <div className="flex gap-2">
                    <Button><ImageIcon className="w-4 h-4 mr-2" /> Add Photo</Button>
                    <Button variant="outline"><Video className="w-4 h-4 mr-2" /> Add Video</Button>
                </div>
                 <div className="border p-4 rounded-lg">
                    <div className="flex items-center gap-3 mb-2">
                        <Avatar>
                            <AvatarImage src={postAuthor.photoURL} alt={postAuthor.name} data-ai-hint={authorImageHint} />
                        </Avatar>
                        <p className="font-semibold">{postAuthor.name}</p>
                    </div>
                    <p className="text-sm text-muted-foreground mb-2">The view from the top was worth the ride!</p>
                    <div className="relative h-48 bg-muted rounded-lg mb-2 overflow-hidden">
                        {log.mediaURL && <Image src={log.mediaURL} alt="Post media" fill className="object-cover" />}
                    </div>
                    <Button variant="ghost" size="sm"><ThumbsUp className="w-4 h-4 mr-2" /> Like</Button>
                </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="spots">
            <Card>
                <CardHeader><CardTitle>Tagged Spots</CardTitle></CardHeader>
                <CardContent><p className="text-muted-foreground">No spots tagged in this adventure yet.</p></CardContent>
            </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}
