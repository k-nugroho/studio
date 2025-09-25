
'use client';

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Plus, MapPin, Loader2, Star, ThumbsDown, Bookmark } from "lucide-react"
import Image from "next/image"
import { Badge } from "@/components/ui/badge"
import { useAuth } from "@/hooks/use-auth.tsx"
import { useState, useEffect } from "react"
import { collection, query, where, onSnapshot, updateDoc, doc, arrayRemove, arrayUnion } from "firebase/firestore"
import type { FavoriteSpot } from "@/lib/types"
import { db } from "@/lib/firebase"
import Link from "next/link"
import { useToast } from "@/hooks/use-toast"
import { cn } from "@/lib/utils"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"

export default function FavoriteSpotsPage() {
  const { user, setUser } = useAuth();
  const { toast } = useToast();
  const [allSpots, setAllSpots] = useState<FavoriteSpot[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  
  useEffect(() => {
    const q = query(collection(db, "favoriteSpots"));
    const unsub = onSnapshot(q, (snapshot) => {
        setAllSpots(snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as FavoriteSpot)));
        setIsLoading(false);
    });
    return () => unsub();
  }, []);

  const handleBookmarkToggle = async (spotId: string, isBookmarked: boolean) => {
      if (!user) return;
      const spotRef = doc(db, "favoriteSpots", spotId);
      const userRef = doc(db, "users", user.uid);
      
      try {
          if (isBookmarked) {
              await updateDoc(spotRef, { bookmarkedBy: arrayRemove(user.uid) });
              await updateDoc(userRef, { bookmarkedSpots: arrayRemove(spotId) });
              setUser({ ...user, bookmarkedSpots: user.bookmarkedSpots?.filter(id => id !== spotId) });
              toast({ title: "Bookmark removed." });
          } else {
              await updateDoc(spotRef, { bookmarkedBy: arrayUnion(user.uid) });
              await updateDoc(userRef, { bookmarkedSpots: arrayUnion(spotId) });
              setUser({ ...user, bookmarkedSpots: [...(user.bookmarkedSpots || []), spotId] });
              toast({ title: "Spot bookmarked!" });
          }
      } catch (error) {
          console.error("Error toggling bookmark:", error);
          toast({ variant: 'destructive', title: "Error", description: "Could not update bookmark."});
      }
  };

  const generateGoogleMapsUrl = (spot: FavoriteSpot) => {
    if (spot.geo) {
        return `https://www.google.com/maps/search/?api=1&query=${spot.geo.lat},${spot.geo.lng}`;
    }
    return `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(spot.address!)}`;
  }
  
  const userBookmarkedSpots = allSpots.filter(spot => user?.bookmarkedSpots?.includes(spot.id));

  const SpotCard = ({ spot }: { spot: FavoriteSpot }) => {
      const isBookmarked = user?.bookmarkedSpots?.includes(spot.id) ?? false;
      return (
          <Card key={spot.id} className="overflow-hidden flex flex-col">
            <div className="relative aspect-video">
              <Image src={spot.photoURL} alt={spot.name} fill className="object-cover" />
               {spot.rating === 'favorite' && (
                   <div className="absolute top-2 right-2 bg-amber-400 text-white rounded-full p-1.5 shadow-lg">
                       <Star className="w-4 h-4" />
                   </div>
               )}
               {spot.rating === 'avoid' && (
                    <div className="absolute top-2 right-2 bg-destructive text-destructive-foreground rounded-full p-1.5 shadow-lg">
                        <ThumbsDown className="w-4 h-4" />
                    </div>
                )}
            </div>
            <CardContent className="p-4 flex-grow">
              <div className="flex justify-between items-start">
                <h3 className="font-semibold">{spot.name}</h3>
                <Badge variant="secondary" className="capitalize">{spot.category}</Badge>
              </div>
              {spot.notes && <p className="text-sm text-muted-foreground mt-2 line-clamp-2">{spot.notes}</p>}
            </CardContent>
            <CardFooter className="p-4 pt-0 flex-col gap-2 items-stretch">
                <Button variant="outline" size="sm" className="w-full" asChild>
                    <a href={generateGoogleMapsUrl(spot)} target="_blank" rel="noopener noreferrer">
                        <MapPin className="w-4 h-4 mr-2" />
                        Show on Map
                    </a>
                </Button>
                <Button 
                    variant={isBookmarked ? "default" : "secondary"}
                    size="sm" 
                    className="w-full" 
                    onClick={() => handleBookmarkToggle(spot.id, isBookmarked)}
                >
                    <Bookmark className="w-4 h-4 mr-2" />
                    {isBookmarked ? "Remove Bookmark" : "Bookmark Spot"}
                </Button>
            </CardFooter>
          </Card>
      )
  };

  if (isLoading) {
      return <div className="flex justify-center items-center h-64"><Loader2 className="w-8 h-8 animate-spin" /></div>
  }

  return (
    <div className="space-y-8">
      <div className="flex items-center justify-between">
        <div>
            <h1 className="text-3xl font-bold">Community Spots</h1>
            <p className="text-muted-foreground">
            A shared collection of must-visit places.
            </p>
        </div>
        <Button asChild>
            <Link href="/garage/spots/add">
                <Plus className="w-4 h-4 mr-2" />
                Add Spot
            </Link>
        </Button>
      </div>
      
       <Tabs defaultValue="all">
            <TabsList className="grid w-full grid-cols-2">
                <TabsTrigger value="all">All Spots ({allSpots.length})</TabsTrigger>
                <TabsTrigger value="bookmarked">My Bookmarks ({userBookmarkedSpots.length})</TabsTrigger>
            </TabsList>
             <TabsContent value="all" className="mt-6">
                {allSpots.length > 0 ? (
                    <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
                       {allSpots.map(spot => <SpotCard key={spot.id} spot={spot} />)}
                    </div>
                ) : (
                    <div className="text-center py-12 border-2 border-dashed rounded-lg">
                        <p className="text-muted-foreground mb-4">No community spots added yet.</p>
                        <Button asChild>
                            <Link href="/garage/spots/add">
                                <Plus className="w-4 h-4 mr-2" />
                                Add the First Spot
                            </Link>
                        </Button>
                    </div>
                )}
            </TabsContent>
            <TabsContent value="bookmarked" className="mt-6">
                 {userBookmarkedSpots.length > 0 ? (
                    <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
                       {userBookmarkedSpots.map(spot => <SpotCard key={spot.id} spot={spot} />)}
                    </div>
                ) : (
                    <div className="text-center py-12 border-2 border-dashed rounded-lg col-span-full">
                        <p className="text-muted-foreground mb-2">You haven't bookmarked any spots yet.</p>
                        <p className="text-xs text-muted-foreground">Click the bookmark icon on any spot to save it here.</p>
                    </div>
                )}
            </TabsContent>
        </Tabs>
    </div>
  )
}
