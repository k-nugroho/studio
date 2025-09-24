
'use client';

import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import type { GenerateRouteSuggestionOutput } from "@/ai/flows/ai-route-suggestion"
import { Map, Pin, Fuel, GlassWater, ArrowLeft, Bot, Save } from "lucide-react"
import MapView from "./map-view";
import { useRouter } from "next/navigation";
import { useToast } from "@/hooks/use-toast";
import { addDoc, collection, serverTimestamp } from "firebase/firestore";
import { db } from "@/lib/firebase";

interface AiRouteSuggestionProps {
  suggestion: GenerateRouteSuggestionOutput;
  onReset: () => void;
}

export default function AiRouteSuggestion({ suggestion, onReset }: AiRouteSuggestionProps) {
  const router = useRouter();
  const { toast } = useToast();

  const allWaypoints = suggestion.mapPoints.split(',').map(p => p.trim());
  
  const handleSaveRoute = async () => {
    const newRoute = {
      name: suggestion.name,
      description: suggestion.routeDescription,
      distanceKm: suggestion.estimatedDistanceKm,
      estimatedTimeMin: suggestion.estimatedTimeMin,
      mapPoints: suggestion.mapPoints,
      createdBy: 'ai' as const,
      createdAt: serverTimestamp(),
    };

    try {
        const docRef = await addDoc(collection(db, "savedRoutes"), newRoute);
        toast({
          title: "Route Saved!",
          description: `"${suggestion.name}" has been added to your plan list.`,
        });
        router.push(`/plan/${docRef.id}`);
    } catch (error) {
        console.error("Error saving route:", error);
        toast({
            variant: "destructive",
            title: "Save Failed",
            description: "Could not save the route to the database."
        })
    }
  };

  return (
    <Card>
      <CardHeader>
        <div className="flex items-start gap-3">
            <Bot className="w-8 h-8 text-primary flex-shrink-0" />
            <div>
                <CardTitle>{suggestion.name}</CardTitle>
                <CardDescription>Here's the AI-generated route we think you'll love.</CardDescription>
            </div>
        </div>
      </CardHeader>
      <CardContent className="space-y-6">
        <div>
          <h3 className="font-semibold mb-2 flex items-center gap-2"><Map className="w-4 h-4"/>Route Description</h3>
          <p className="text-sm text-muted-foreground">{suggestion.routeDescription}</p>
        </div>

        <div className="h-64 bg-muted rounded-lg flex items-center justify-center overflow-hidden">
          <MapView 
            waypoints={allWaypoints}
            iconUrl="https://png.pngtree.com/png-vector/20240508/ourmid/pngtree-the-location-icon-features-a-stylized-red-pinpoint-shape-with-subtle-png-image_12382511.png"
          />
        </div>
        
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 text-sm">
            <div className="flex items-start gap-3">
                <Fuel className="w-5 h-5 mt-1 text-primary" />
                <div>
                    <h4 className="font-semibold">Est. Fuel</h4>
                    <p className="text-muted-foreground">{suggestion.estimatedFuelConsumption} L</p>
                </div>
            </div>
            <div className="flex items-start gap-3">
                <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="w-5 h-5 mt-1 text-primary"><path d="M4 15.5A3.5 3.5 0 0 1 7.5 12h9a3.5 3.5 0 0 1 0 7h-9A3.5 3.5 0 0 1 4 15.5Z"/><path d="m13 5 3 3 3-3"/></svg>
                <div>
                    <h4 className="font-semibold">Est. Distance</h4>
                    <p className="text-muted-foreground">{suggestion.estimatedDistanceKm} km</p>
                </div>
            </div>
             <div className="flex items-start gap-3">
                <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="w-5 h-5 mt-1 text-primary"><circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/></svg>
                <div>
                    <h4 className="font-semibold">Est. Time</h4>
                    <p className="text-muted-foreground">{suggestion.estimatedTimeMin} min</p>
                </div>
            </div>
            <div className="flex items-start gap-3">
                <Pin className="w-5 h-5 mt-1 text-primary"/>
                <div>
                    <h4 className="font-semibold">Notable Spots</h4>
                    <p className="text-muted-foreground">{suggestion.notableSpots}</p>
                </div>
            </div>
        </div>
      </CardContent>
      <CardFooter className="flex justify-between">
        <Button variant="outline" onClick={onReset}>
            <ArrowLeft className="w-4 h-4 mr-2" />
            Generate Another
        </Button>
        <Button onClick={handleSaveRoute}>
            <Save className="w-4 h-4 mr-2" />
            Save to My Routes
        </Button>
      </CardFooter>
    </Card>
  )
}
