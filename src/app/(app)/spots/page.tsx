import { favoriteSpots } from "@/lib/data"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Plus, MapPin } from "lucide-react"
import Image from "next/image"
import { Badge } from "@/components/ui/badge"
import { placeholderImages } from "@/lib/placeholder-images"

export default function FavoriteSpotsPage() {
  return (
    <div className="space-y-8">
      <div className="flex items-center justify-between">
        <div>
            <h1 className="text-3xl font-bold">Favorite Spots</h1>
            <p className="text-muted-foreground">
            Your collection of must-visit places.
            </p>
        </div>
        <Button>
            <Plus className="w-4 h-4 mr-2" />
            Add Spot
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
                </div>
                <CardContent className="p-4">
                  <div className="flex justify-between items-start">
                    <h3 className="font-semibold">{favSpot.spot.name}</h3>
                    <Badge variant="secondary" className="capitalize">{favSpot.spot.category}</Badge>
                  </div>
                  {favSpot.spot.notes && <p className="text-sm text-muted-foreground mt-2">{favSpot.spot.notes}</p>}
                </CardContent>
                <CardContent className="p-4 pt-0">
                    <Button variant="outline" size="sm" className="w-full">
                        <MapPin className="w-4 h-4 mr-2" />
                        Show on Map
                    </Button>
                </CardContent>
              </Card>
            )})}
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
