
'use client';

import { favoriteSpots as mockFavoriteSpots } from "@/lib/data"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Plus, MapPin, Loader2, Star, ThumbsDown } from "lucide-react"
import Image from "next/image"
import { Badge } from "@/components/ui/badge"
import { placeholderImages } from "@/lib/placeholder-images"
import { useAuth } from "@/hooks/use-auth.tsx"
import { useState, useEffect } from "react"
import { collection, query, where, onSnapshot } from "firebase/firestore"
import type { FavoriteSpot } from "@/lib/types"
import { db } from "@/lib/firebase"
import Link from "next/link"

export default function FavoriteSpotsPage() {
  const { user, isLoading: isAuthLoading } = useAuth();
  const [favoriteSpots, setFavoriteSpots] = useState<FavoriteSpot[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  
  useEffect(() => {
    if (!user) {
        if (!isAuthLoading) setIsLoading(false);
        return;
    }
    const q = query(collection(db, "favoriteSpots"), where("ownerId", "==", user.uid));
    const unsub = onSnapshot(q, (snapshot) => {
        setFavoriteSpots(snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as FavoriteSpot)));
        setIsLoading(false);
    });
    return () => unsub();
  }, [user, isAuthLoading]);

  const generateGoogleMapsUrl = (spot: FavoriteSpot['spot']) => {
    if (spot.geo) {
        return `https://www.google.com/maps/search/?api=1&query=${spot.geo.lat},${spot.geo.lng}`;
    }
    return `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(spot.address!)}`;
  }

  if (isLoading || isAuthLoading) {
      return <div className="flex justify-center items-center h-64"><Loader2 className="w-8 h-8 animate-spin" /></div>
  }

  return (
    <div className="space-y-8">
      <div className="flex items-center justify-between">
        <div>
            <h1 className="text-3xl font-bold">Favorite Spots</h1>
            <p className="text-muted-foreground">
            Your collection of must-visit places.
            </p>
        </div>
        <Button asChild>
            <Link href="/garage/spots/add">
                <Plus className="w-4 h-4 mr-2" />
                Add Spot
            </Link>
        </Button>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>My Spots</CardTitle>
          <CardDescription>You have {favoriteSpots.length} saved spots.</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {favoriteSpots.map(favSpot => {
              const imageHint = placeholderImages.find(p => p.imageUrl === favSpot.spot.photoURL)?.imageHint || 'cafe building';
              return (
              <Card key={favSpot.id} className="overflow-hidden">
                <div className="relative aspect-video">
                  <Image src={favSpot.spot.photoURL} alt={favSpot.spot.name} fill className="object-cover" data-ai-hint={imageHint} />
                   {favSpot.spot.rating === 'favorite' && (
                       <div className="absolute top-2 right-2 bg-amber-400 text-white rounded-full p-1.5 shadow-lg">
                           <Star className="w-4 h-4" />
                       </div>
                   )}
                   {favSpot.spot.rating === 'avoid' && (
                        <div className="absolute top-2 right-2 bg-destructive text-destructive-foreground rounded-full p-1.5 shadow-lg">
                            <ThumbsDown className="w-4 h-4" />
                        </div>
                    )}
                </div>
                <CardContent className="p-4">
                  <div className="flex justify-between items-start">
                    <h3 className="font-semibold">{favSpot.spot.name}</h3>
                    <Badge variant="secondary" className="capitalize">{favSpot.spot.category}</Badge>
                  </div>
                  {favSpot.spot.notes && <p className="text-sm text-muted-foreground mt-2 line-clamp-2">{favSpot.spot.notes}</p>}
                </CardContent>
                <CardContent className="p-4 pt-0">
                    <Button variant="outline" size="sm" className="w-full" asChild>
                        <a href={generateGoogleMapsUrl(favSpot.spot)} target="_blank" rel="noopener noreferrer">
                            <MapPin className="w-4 h-4 mr-2" />
                            Show on Map
                        </a>
                    </Button>
                </CardContent>
              </Card>
            )})}
          </div>
           {favoriteSpots.length === 0 && (
                <div className="text-center py-12 border-2 border-dashed rounded-lg">
                    <p className="text-muted-foreground mb-4">No favorite spots saved yet.</p>
                    <Button asChild>
                        <Link href="/garage/spots/add">
                            <Plus className="w-4 h-4 mr-2" />
                            Add Your First Spot
                        </Link>
                    </Button>
                </div>
           )}
        </CardContent>
      </Card>
    </div>
  )
}
