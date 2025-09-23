
'use client';

import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { Play, Pause, Square, Compass, MapPin } from "lucide-react"
import MapView from "@/components/plan/map-view"
import { savedRoutes } from "@/lib/data"

export default function RidePage() {
    // Dummy data for an active route
    const activeRoute = savedRoutes[0];
    const waypoints = activeRoute.mapPoints.split(',').map(p => p.trim());

  return (
    <div className="relative h-[calc(100vh-12rem)] w-full">
      <div className="absolute inset-0 bg-muted flex items-center justify-center">
        <MapView waypoints={waypoints} />
      </div>

      <div className="absolute top-4 left-4 right-4 grid grid-cols-3 gap-4">
        <Card className="text-center">
          <CardContent className="p-4">
            <p className="text-xs text-muted-foreground">SPEED</p>
            <p className="text-2xl font-bold">45 <span className="text-base font-normal">km/h</span></p>
          </CardContent>
        </Card>
        <Card className="text-center">
          <CardContent className="p-4">
            <p className="text-xs text-muted-foreground">DISTANCE</p>
            <p className="text-2xl font-bold">12.3 <span className="text-base font-normal">km</span></p>
          </CardContent>
        </Card>
        <Card className="text-center">
          <CardContent className="p-4">
            <p className="text-xs text-muted-foreground">DURATION</p>
            <p className="text-2xl font-bold">28 <span className="text-base font-normal">min</span></p>
          </CardContent>
        </Card>
      </div>

      <div className="absolute bottom-4 left-4 right-4 flex justify-center items-center gap-4">
        <Button variant="secondary" size="lg" className="w-24 h-24 rounded-full flex flex-col items-center justify-center">
          <MapPin className="w-8 h-8 mb-1" />
          <span className="text-xs">Waypoints</span>
        </Button>
        
        <div className="flex gap-4 p-2 bg-background/80 backdrop-blur-sm rounded-full border">
            <Button variant="default" className="w-24 h-24 rounded-full shadow-lg">
                <Play className="w-12 h-12" />
            </Button>
            <Button variant="secondary" className="w-24 h-24 rounded-full">
                <Pause className="w-12 h-12" />
            </Button>
            <Button variant="destructive" className="w-24 h-24 rounded-full">
                <Square className="w-12 h-12" />
            </Button>
        </div>
      </div>
    </div>
  )
}
