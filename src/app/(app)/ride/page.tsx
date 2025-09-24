
'use client';

import { useState, useEffect, Suspense } from "react";
import { useSearchParams } from "next/navigation";
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Play, Pause, Square, Compass, Route } from "lucide-react"
import MapView from "@/components/plan/map-view"
import type { SavedRoute } from "@/lib/types";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import Link from "next/link";
import { Separator } from "@/components/ui/separator";
import { collection, onSnapshot } from "firebase/firestore";
import { db } from "@/lib/firebase";

function RidePageClient() {
    const [isRiding, setIsRiding] = useState(false);
    const [isPaused, setIsPaused] = useState(true);
    const [activeRoute, setActiveRoute] = useState<SavedRoute | null>(null);
    const [savedRoutes, setSavedRoutes] = useState<SavedRoute[]>([]);

    const searchParams = useSearchParams();
    const routeIdFromQuery = searchParams.get('routeId');

    useEffect(() => {
        const unsubscribe = onSnapshot(collection(db, 'savedRoutes'), snapshot => {
            setSavedRoutes(snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as SavedRoute)));
        });
        return () => unsubscribe();
    }, []);

    useEffect(() => {
        if (routeIdFromQuery && savedRoutes.length > 0) {
            const route = savedRoutes.find(r => r.id === routeIdFromQuery);
            if (route) {
                setActiveRoute(route);
                setIsRiding(true);
                setIsPaused(false);
            }
        }
    }, [routeIdFromQuery, savedRoutes]);

    const waypoints = activeRoute ? activeRoute.mapPoints.split(',').map(p => p.trim()) : [];
    
    const handleSelectRoute = (routeId: string) => {
        const route = savedRoutes.find(r => r.id === routeId);
        if (route) {
            setActiveRoute(route);
            setIsRiding(true);
            setIsPaused(false);
        }
    }

    const handleJustRide = () => {
        setActiveRoute(null);
        setIsRiding(true);
        setIsPaused(false);
    }

    const resetRide = () => {
        setIsRiding(false);
        setActiveRoute(null);
        setIsPaused(true);
    }

    if (!isRiding) {
        return (
            <div className="flex items-center justify-center h-full p-4">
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

                        <div className="relative flex items-center">
                            <Separator className="flex-grow" />
                            <span className="flex-shrink-0 bg-card px-2 text-sm text-muted-foreground">OR</span>
                            <Separator className="flex-grow" />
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
    <div className="relative h-full w-full flex flex-col">
        <div className="absolute top-4 left-4 right-4 z-10">
            <Card className="max-w-md mx-auto">
                <CardContent className="p-3 flex items-center justify-between">
                    <div>
                        <h3 className="font-bold truncate">{activeRoute ? activeRoute.name : 'Free Ride'}</h3>
                        <p className="text-xs text-muted-foreground truncate">{activeRoute ? activeRoute.description : 'Tracking your spontaneous adventure.'}</p>
                    </div>
                    <Button size="sm" variant="link" className="p-0 h-auto text-xs shrink-0" onClick={resetRide}>
                        End Ride
                    </Button>
                </CardContent>
            </Card>
        </div>

        <div className="flex-grow bg-muted flex items-center justify-center">
            <MapView waypoints={waypoints} />
        </div>
      
        <div className="flex-shrink-0 bg-background/80 backdrop-blur-sm border-t p-4 space-y-4">
             <div className="grid grid-cols-3 gap-4 text-center">
                <div>
                    <p className="text-xs text-muted-foreground">SPEED</p>
                    <p className="text-2xl font-bold">45 <span className="text-sm font-normal">km/h</span></p>
                </div>
                <div>
                    <p className="text-xs text-muted-foreground">DISTANCE</p>
                    <p className="text-2xl font-bold">12.3 <span className="text-sm font-normal">km</span></p>
                </div>
                <div>
                    <p className="text-xs text-muted-foreground">DURATION</p>
                    <p className="text-2xl font-bold">28 <span className="text-sm font-normal">min</span></p>
                </div>
            </div>

            <div className="flex justify-center items-center gap-4">
                <Button variant={isPaused ? "default" : "secondary"} className="w-24 h-24 rounded-full shadow-lg" onClick={() => setIsPaused(!isPaused)}>
                    {isPaused ? <Play className="w-12 h-12" /> : <Pause className="w-12 h-12" />}
                </Button>
                <Button variant="destructive" className="w-24 h-24 rounded-full" onClick={resetRide}>
                    <Square className="w-12 h-12" />
                </Button>
            </div>
        </div>
    </div>
  )
}


export default function RidePage() {
    return (
        <Suspense fallback={<div>Loading...</div>}>
            <RidePageClient />
        </Suspense>
    )
}
