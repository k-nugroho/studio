
'use client';

import { useState } from "react";
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Play, Pause, Square, Compass, MapPin, Route } from "lucide-react"
import MapView from "@/components/plan/map-view"
import { savedRoutes } from "@/lib/data"
import type { SavedRoute } from "@/lib/types";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import Link from "next/link";
import { Separator } from "@/components/ui/separator";

export default function RidePage() {
    const [isRiding, setIsRiding] = useState(false);
    const [activeRoute, setActiveRoute] = useState<SavedRoute | null>(null);

    const waypoints = activeRoute ? activeRoute.mapPoints.split(',').map(p => p.trim()) : [];
    
    const handleSelectRoute = (routeId: string) => {
        const route = savedRoutes.find(r => r.id === routeId);
        if (route) {
            setActiveRoute(route);
            setIsRiding(true);
        }
    }

    const handleJustRide = () => {
        setActiveRoute(null);
        setIsRiding(true);
    }

    const resetRide = () => {
        setIsRiding(false);
        setActiveRoute(null);
    }

    if (!isRiding) {
        return (
            <div className="flex items-center justify-center h-full">
                <Card className="w-full max-w-lg">
                    <CardHeader>
                        <CardTitle>Start Your Ride</CardTitle>
                        <CardDescription>Select a planned route or just start riding.</CardDescription>
                    </CardHeader>
                    <CardContent className="space-y-4">
                        <Select onValueChange={handleSelectRoute}>
                            <SelectTrigger>
                                <SelectValue placeholder="Choose a route to follow..." />
                            </SelectTrigger>
                            <SelectContent>
                                {savedRoutes.map(route => (
                                    <SelectItem key={route.id} value={route.id}>
                                        {route.name} ({route.distanceKm} km)
                                    </SelectItem>
                                ))}
                            </SelectContent>
                        </Select>

                        <div className="relative">
                            <Separator />
                            <span className="absolute left-1/2 -translate-x-1/2 -top-2.5 bg-card px-2 text-sm text-muted-foreground">OR</span>
                        </div>
                        
                        <Button onClick={handleJustRide} variant="secondary" className="w-full">
                            <Compass className="w-4 h-4 mr-2" />
                            Just Ride
                        </Button>

                         <p className="text-center text-sm text-muted-foreground pt-2">Don't have a plan?</p>
                        <Button variant="outline" className="w-full" asChild>
                            <Link href="/plan">
                                <Route className="w-4 h-4 mr-2" />
                                Create a New Plan
                            </Link>
                        </Button>
                    </CardContent>
                </Card>
            </div>
        )
    }

  return (
    <div className="relative h-[calc(100vh-12rem)] w-full">
      <div className="absolute inset-0 bg-muted flex items-center justify-center">
        <MapView waypoints={waypoints} />
      </div>
      
       <div className="absolute top-4 left-4">
        <Card className="max-w-sm">
            <CardContent className="p-3">
                <h3 className="font-bold truncate">{activeRoute ? activeRoute.name : 'Free Ride'}</h3>
                <p className="text-xs text-muted-foreground truncate">{activeRoute ? activeRoute.description : 'Tracking your spontaneous adventure.'}</p>
                 <Button size="sm" variant="link" className="p-0 h-auto text-xs" onClick={resetRide}>
                    End Ride & Change Mode
                </Button>
            </CardContent>
        </Card>
      </div>

      <div className="absolute top-4 right-4 grid grid-cols-1 gap-4">
        <Card className="text-center">
          <CardContent className="p-3">
            <p className="text-xs text-muted-foreground">SPEED</p>
            <p className="text-xl font-bold">45 <span className="text-sm font-normal">km/h</span></p>
          </CardContent>
        </Card>
        <Card className="text-center">
          <CardContent className="p-3">
            <p className="text-xs text-muted-foreground">DISTANCE</p>
            <p className="text-xl font-bold">12.3 <span className="text-sm font-normal">km</span></p>
          </CardContent>
        </Card>
        <Card className="text-center">
          <CardContent className="p-3">
            <p className="text-xs text-muted-foreground">DURATION</p>
            <p className="text-xl font-bold">28 <span className="text-sm font-normal">min</span></p>
          </CardContent>
        </Card>
      </div>

      <div className="absolute bottom-4 left-4 right-4 flex justify-center items-center gap-4">
        <div className="flex gap-4 p-2 bg-background/80 backdrop-blur-sm rounded-full border">
            <Button variant="default" className="w-24 h-24 rounded-full shadow-lg">
                <Play className="w-12 h-12" />
            </Button>
            <Button variant="secondary" className="w-24 h-24 rounded-full">
                <Pause className="w-12 h-12" />
            </Button>
            <Button variant="destructive" className="w-24 h-24 rounded-full" onClick={resetRide}>
                <Square className="w-12 h-12" />
            </Button>
        </div>
      </div>
    </div>
  )
}
