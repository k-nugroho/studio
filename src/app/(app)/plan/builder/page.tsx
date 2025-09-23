
'use client';

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import MapView from "@/components/plan/map-view";

export default function RouteBuilderPage() {
  return (
     <div className="space-y-8">
        <div>
            <h1 className="text-3xl font-bold">Manual Route Builder</h1>
            <p className="text-muted-foreground">
                Click on the map to add waypoints and build your route.
            </p>
        </div>
        <Card>
            <CardContent className="h-[calc(100vh-16rem)] md:h-[calc(100vh-18rem)] bg-muted flex items-center justify-center rounded-lg overflow-hidden p-0">
                <MapView waypoints={["Jakarta", "Bogor", "Puncak Pass"]} />
            </CardContent>
        </Card>
    </div>
  )
}
